(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const routeNotes = {
    all: pair('Follow curved arrows and dots above the cup, straight arrows through the wall, and waves beside it.', '顺着杯口的弯箭头和小点、穿过杯壁的直箭头，以及杯旁的波浪线追踪热量。'),
    top: pair('Curved arrows show warm air rising. Dots represent water molecules escaping as vapor.', '弯箭头表示暖空气上升。小点表示离开水面、变成水蒸气的水分子。'),
    wall: pair('The straight arrows trace energy through the cup wall. A narrow layer of trapped air slows this path.', '直箭头标出热量穿过杯壁的路径。杯套里的薄空气层能减慢传热。'),
    rays: pair('Wavy lines show infrared energy leaving the sides. With the reflective liner in place, heat still escapes through the top and wall.', '波浪线表示杯子侧面向外发出红外辐射。装上反射层后，热量仍能从杯口和杯壁散出。')
  };
  const flaskNotes = {
    stopper: pair('The stopper limits air exchange and evaporation at the neck. Some heat can still conduct through it.', '瓶塞能减弱瓶口处的空气交换和蒸发。少量热量仍能通过瓶塞传导。'),
    vacuum: pair('The gap between the walls contains very little gas. That cuts down gas conduction and leaves almost no gas to circulate.', '两层瓶壁之间几乎没有气体。气体传导很弱，也几乎没有气体可以形成对流。'),
    mirror: pair('The mirror-like coating reduces infrared energy transfer across the gap. Radiation can still cross empty space.', '镜面层能减弱跨过夹层的红外辐射。即使夹层是真空，辐射也能通过。')
  };
  const playText = {
    play: pair('Play cooling', '播放降温'),
    pause: pair('Pause cooling', '暂停降温'),
    replay: pair('Replay cooling', '重播降温')
  };
  const flaskDirections = {
    hot: pair('Outward · The hot water loses energy to the cooler room.', '向外 · 热水把能量传给较冷的周围环境。'),
    cold: pair('Inward · The warmer room transfers energy to the ice water.', '向内 · 较暖的周围环境把能量传给冰水。')
  };
  const partNames = {
    lid: pair('a lid', '杯盖'),
    sleeve: pair('an air-gap sleeve', '空气夹层杯套'),
    liner: pair('a reflective liner', '反射层')
  };
  const partKeys = Object.keys(partNames);
  const englishList = new Intl.ListFormat('en');
  const designCopy = Object.fromEntries(Array.from({ length: 8 }, (_, mask) => {
    const names = partKeys.filter((key, index) => mask & (1 << index)).map(key => partNames[key]);
    if (!names.length) return [mask, pair('B is bare. Both cups have the same design.', 'B 杯未加零件。两杯的设计相同。')];
    return [mask, pair(`Cup B has ${englishList.format(names.map(name => name.en))}.`, `B 杯装有${names.map(name => name.zh).join('、')}。`)];
  }));
  const chartTemperatures = [20, 30, 40, 50, 60, 70];
  const chartTimes = [0, 5, 10, 15, 20, 25, 30];

  function quizItem(en, zh, choices, explanation) {
    return { q: pair(en, zh), options: choices.map(([a, b]) => pair(a, b)), answer: 0, explain: pair(...explanation) };
  }

  const quiz = [
    quizItem('Energy passes through a solid cup wall. Which process is happening in the wall?', '能量穿过固体杯壁。杯壁里发生了哪种热传递？', [
      ['Conduction', '热传导'], ['Convection', '对流'], ['Evaporation', '蒸发'], ['Freezing', '凝固']
    ], ['Neighboring particles pass energy through the solid wall.', '杯壁内相邻的粒子把能量逐步向外传递。']),
    quizItem('What carries energy away by convection at an open cup’s top?', '敞口杯的杯口处，什么通过对流带走能量？', [
      ['Moving warm air', '流动的暖空气'], ['The solid cup rim', '固体杯沿'], ['Infrared waves', '红外辐射'], ['The thermometer scale', '温度计刻度']
    ], ['Warm air rises and cooler air replaces it. Energy moves with the flowing air.', '暖空气上升，凉空气补进来。空气流动时会携带能量。']),
    quizItem('Which setup isolates the effect of a lid?', '哪种安排能单独比较杯盖的作用？', [
      ['Use identical cups and cover just one.', '用两个相同的杯子，只给一个加盖。'], ['Start the covered cup warmer.', '让有盖杯的起始水温更高。'], ['Add a sleeve and a lid to one cup.', '给其中一个杯子同时加盖和杯套。'], ['Put the cups in rooms at different temperatures.', '把两杯水放在室温不同的地方。']
    ], ['Change one part. Keep the starting temperature, water amount, cup shape, and surroundings the same.', '每次只改一处。起始水温、水量、杯子形状和周围环境都要相同。']),
    quizItem('You want to compare the cups after 10 minutes. Where should you read the curves?', '要比较第 10 分钟的水温，应该怎样读图？', [
      ['Read both curves at the 10-minute line.', '沿第 10 分钟的竖线读出两条曲线的水温。'], ['Read A at 10 minutes and B at 20 minutes.', '读 A 杯第 10 分钟和 B 杯第 20 分钟。'], ['Choose the lowest point on each curve.', '读两条曲线各自的最低点。'], ['Read where both curves start.', '读两条曲线共同的起点。']
    ], ['The vertical line fixes elapsed time. Differences at that line show the effect of the design.', '竖线把经过时间固定在同一个值。此处的温差反映了改装的效果。']),
    quizItem('Both cups start at 70 °C. At the same moment, A is 48 °C and B is 56 °C. How much less did B cool?', '两杯水起初都是 70 ℃。同一时刻，A 杯是 48 ℃，B 杯是 56 ℃。B 杯少降了多少？', [
      ['8 °C', '8 ℃'], ['14 °C', '14 ℃'], ['22 °C', '22 ℃'], ['34 °C', '34 ℃']
    ], ['A dropped by 22 °C and B by 14 °C. The difference is 8 °C.', 'A 杯降了 22 ℃，B 杯降了 14 ℃，两者相差 8 ℃。']),
    quizItem('A cup has a shiny liner facing a gap, and its top stays open. Which routes can still carry energy away?', '杯壁的反射层朝向空隙，杯口敞开。热量还能沿哪些路径散出？', [
      ['Through the wall and out the open top', '穿过杯壁，也能从杯口散出'], ['Only out the open top', '只能从杯口散出'], ['Only as infrared waves', '只能以红外辐射的形式散出'], ['All heat paths stop.', '所有散热路径都停止了。']
    ], ['The liner reduces radiation across the gap. Conduction and air movement can still transfer energy.', '反射层减弱跨过空隙的热辐射。热传导和空气流动仍能传递能量。']),
    quizItem('What can transfer energy across a perfect vacuum?', '什么能穿过完全真空来传递能量？', [
      ['Infrared radiation', '红外辐射'], ['A rising current of air in the vacuum', '真空中上升的空气'], ['Collisions between gas particles in a perfect vacuum', '完全真空中气体粒子的碰撞'], ['Liquid water flowing in the gap', '夹层中流动的液态水']
    ], ['Infrared waves can travel through empty space. Conduction and convection across a gap need matter.', '红外辐射可以穿过真空。热传导和对流要借助物质才能跨过空隙。']),
    quizItem('A cup is only a little warmer than the room. Why is its cooling curve almost flat?', '杯里的水只比室温高一点。它的降温曲线为什么几乎是平的？', [
      ['The small temperature difference slows net heat transfer.', '温差很小，净传热较慢。'], ['Its water molecules have stopped moving.', '水分子已经停止运动。'], ['The cup gains warmer water.', '杯子里加入了更热的水。'], ['The graph’s time axis moves more slowly.', '图上的时间轴走得更慢了。']
    ], ['As the water approaches room temperature, it loses less energy each minute.', '水温越接近室温，每分钟散失的能量就越少。'])
  ];

  const room = 22;
  const start = 70;
  const duration = 30;
  const bare = { wall: 0.022, convection: 0.021, evaporation: 0.012, rays: 0.009 };

  function coolingRates(parts) {
    return {
      wall: parts.sleeve ? 0.0077 : bare.wall,
      convection: parts.lid ? 0.0047 : bare.convection,
      evaporation: parts.lid ? 0.0012 : bare.evaporation,
      rays: parts.liner ? 0.0018 : bare.rays
    };
  }

  function temperature(rates, time) {
    const total = rates.wall + rates.convection + rates.evaporation + rates.rays;
    return room + (start - room) * Math.exp(-total * time);
  }

  function makeCup(el, id) {
    const flow = (kind, color, paths) => `<g class="flow ${kind}" style="--flow:1" fill="none" stroke="${color}" stroke-linecap="round">
      <path d="${paths}" stroke-width="1.2" opacity=".50" marker-end="url(#${id}-${kind}-arrow)"/>
      <path d="${paths}" class="stream" stroke-width="3" stroke-dasharray="5 17" opacity=".83"/>
    </g>`;
    el.innerHTML = `<svg viewBox="0 0 288 192" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="${id}-halo"><stop stop-color="#fc7944" stop-opacity=".5"/><stop offset="1" stop-color="#ee539f" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}-glass" x2="1" y2=".1"><stop stop-color="#8994dc"/><stop offset=".17" stop-color="#332c68"/><stop offset=".78" stop-color="#51447e"/><stop offset="1" stop-color="#b0a3e5"/></linearGradient>
        <linearGradient id="${id}-water" x1="0" y1="0" x2="0" y2="1"><stop class="heat-hot" stop-color="#fff6ab"/><stop class="heat-mid" offset=".36" stop-color="#ffad61"/><stop class="heat-low" offset="1" stop-color="#d64784"/></linearGradient>
        <linearGradient id="${id}-coolglass" x2="1" y2=".2"><stop stop-color="#7367b5"/><stop offset=".45" stop-color="#28294d"/><stop offset="1" stop-color="#9baddb"/></linearGradient>
        <linearGradient id="${id}-silver"><stop stop-color="#edf0ff"/><stop offset=".31" stop-color="#8899ce"/><stop offset=".55" stop-color="#eef7ff"/><stop offset="1" stop-color="#98abd9"/></linearGradient>
        <pattern id="${id}-mesh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path d="M0 0v6" stroke="#adb9f0" stroke-opacity=".4" stroke-width="2"/></pattern>
        ${Object.entries({ top: '#ffe1a4', wall: '#ffa975', rays: '#b9e9ff' }).map(([kind, color]) => `<marker id="${id}-${kind}-arrow" markerWidth="6" markerHeight="6" refX="4.5" refY="3" orient="auto"><path d="M1 1l3 2-3 2" fill="none" stroke="${color}" stroke-linecap="round"/></marker>`).join('')}
      </defs>
      <ellipse class="heat-halo" cx="144" cy="115" rx="119" ry="72" fill="url(#${id}-halo)"/>
      <ellipse cx="144" cy="171" rx="108" ry="12" fill="none" stroke="#c6c4ff" stroke-opacity=".20"/>
      <ellipse cx="144" cy="171" rx="77" ry="7" fill="#0c0d26" opacity=".66"/>
      <path d="M193 87q40-11 38 18-2 24-42 30m6-38q25-6 22 8-3 14-23 17" fill="url(#${id}-coolglass)" fill-rule="evenodd" stroke="#aaa8da" stroke-width="1.5"/>
      <path d="M86 68h116l-11 87q-1 15-47 15t-47-15Z" fill="url(#${id}-glass)" stroke="#b0a7df" stroke-width="1.6"/>
      <ellipse cx="144" cy="68" rx="58" ry="11" fill="#352953" stroke="#d4cbfa" stroke-width="1.5"/>
      <path d="M93 85q51-13 102 0l-9 68q-2 10-42 10t-42-10Z" fill="url(#${id}-water)"/>
      <ellipse class="heat-surface" cx="144" cy="85" rx="51" ry="8" fill="#ffcb79" stroke="#fff1bf" stroke-opacity=".75"/>
      <path d="M107 85q35-9 75-1m-65 4q30 4 54-1M97 102l6 46" fill="none" stroke="#fff1c7" stroke-opacity=".49" stroke-linecap="round"/>
      <path d="M180 111l-5 36q-2 5-9 6m-53 1q10 3 21 3" fill="none" stroke="#961e65" stroke-opacity=".38" stroke-width="2" stroke-linecap="round"/>
      <g class="hardware sleeve">
        <path d="M87 105q4 11 19 14l4 33q-18-3-20-13Zm114 0q-4 11-19 14l-4 33q18-3 20-13Z" fill="url(#${id}-mesh)" stroke="#c3c6f8" stroke-width="1.8"/>
        <path d="m91 117 2 17q2 7 11 11m93-28-2 17q-2 7-11 11" fill="none" stroke="#edf0ff" stroke-width="1.5" stroke-dasharray="2 3"/>
      </g>
      <g class="hardware liner" stroke="url(#${id}-silver)" fill="none" stroke-width="3.4" stroke-linecap="round">
        <path d="m79 93 7 52q1 12 11 17m113-69-7 52q-1 12-11 17"/>
        <path d="M209 112v10m-5-5h10" stroke="#f1fbff" stroke-width="1.3"/>
      </g>
      ${flow('wall', '#ffa975', 'M119 119H43 M127 136H55')}
      ${flow('rays', '#b9e9ff', 'M192 115q8-13 16 0t16 0 16 0 16 0 M191 142q8-12 16 0t16 0 16 0 16 0')}
      ${flow('top', '#ffe1a4', 'M133 61C117 52 140 42 124 30 114 22 118 15 125 8 M151 58C165 47 140 42 153 31 164 22 167 18 162 10')}
      <path class="flow vapor top stream" d="M143 62Q148 49 143 38T145 7M114 62Q106 47 111 37" fill="none" stroke="#fff1c7" stroke-width="4" stroke-linecap="round" stroke-dasharray=".1 11"/>
      <g class="hardware lid">
        <path d="M86 65q0-12 29-15h58q29 3 29 15v6q-5 8-58 9t-58-9Z" fill="url(#${id}-coolglass)" stroke="#c1c6ff" stroke-width="1.6"/>
        <ellipse cx="144" cy="65" rx="56" ry="8" fill="#766db4" stroke="#c9ceff" stroke-opacity=".65"/>
        <path d="M129 58v-5q0-6 15-6t15 6v5Z" fill="url(#${id}-silver)" stroke="#d8ddff"/>
      </g>
    </svg>`;
    return {
      el,
      glow: $('.heat-halo', el),
      colors: $$('.heat-hot,.heat-mid,.heat-low,.heat-surface', el),
      paths: { wall: $('.wall', el), rays: $('.rays', el), convection: $('.flow.top:not(.vapor)', el), evaporation: $('.vapor', el) }
    };
  }

  function paintCup(cup, temp, rates) {
    const warmth = (temp - room) / (start - room);
    cup.glow.style.opacity = 0.14 + 0.86 * warmth;
    const palette = [
      [232, 99, 98 - 12 * warmth], [256, 84, 56 + 13 * warmth],
      [287, 69, 36 + 18 * warmth], [239, 89, 64 + 14 * warmth]
    ];
    // Shift from violet through red and amber without passing through green.
    cup.colors.forEach((el, index) => {
      const [hue, sat, light] = palette[index];
      const warmHue = [412, 392, 332, 400][index];
      const color = `hsl(${hue + (warmHue - hue) * warmth} ${sat}% ${light}%)`;
      el.setAttribute(index === 3 ? 'fill' : 'stop-color', color);
    });
    Object.entries(cup.paths).forEach(([key, path]) => {
      path.style.setProperty('--flow', Math.sqrt(warmth) * rates[key] / bare[key]);
    });
  }

  function makeChart(chart) {
    chart.innerHTML = '<g class="chart-scale"></g><path class="chart-a"/><path class="chart-b"/><path class="chart-cursor"/><circle class="chart-point-a" r="5"/><rect class="chart-point-b" width="9" height="9" rx="1"/>';
    const scale = $('.chart-scale', chart);
    const first = $('.chart-a', chart);
    const second = $('.chart-b', chart);
    const cursor = $('.chart-cursor', chart);
    const markA = $('.chart-point-a', chart);
    const markB = $('.chart-point-b', chart);
    const left = 30;
    const top = 11;
    const bottom = 152;
    let right = 310;
    const x = time => left + time * (right - left) / duration;
    const y = temp => bottom - (temp - 20) * (bottom - top) / (start - 20);

    return {
      plot(designed) {
        const width = Math.max(200, Math.floor(chart.getBoundingClientRect().width));
        right = width - 13;
        chart.setAttribute('viewBox', `0 0 ${width} 180`);
        scale.innerHTML = chartTemperatures.map(t => `<path class="chart-grid" d="M${left} ${y(t)}H${right}"/><text class="chart-tick" x="24" y="${y(t) + 5}" text-anchor="end">${t}</text>`).join('') +
          chartTimes.map(t => `<text class="chart-tick" x="${x(t)}" y="174" text-anchor="middle">${t}</text>`).join('');
        const points = rates => Array.from({ length: 61 }, (_, i) => {
          const time = i / 2;
          return `${i ? 'L' : 'M'}${x(time).toFixed(2)} ${y(temperature(rates, time)).toFixed(2)}`;
        }).join(' ');
        first.setAttribute('d', points(bare));
        second.setAttribute('d', points(designed));
      },
      mark(time, a, b) {
        const px = x(time);
        cursor.setAttribute('d', `M${px} ${top}V${bottom}`);
        markA.setAttribute('cx', px);
        markA.setAttribute('cy', y(a));
        markB.setAttribute('x', px - 4.5);
        markB.setAttribute('y', y(b) - 4.5);
      }
    };
  }

  Lab.ready(() => {
    const thermal = $('#thermal');
    const clocks = [$('#heat-clock'), $('#curve-clock')];
    const playButtons = $$('[data-heat-play]');
    const sliders = [$('#heat-time'), $('#curve-time')];
    const chartElement = $('#cooling-chart');
    const chart = makeChart(chartElement);
    const cups = [makeCup($('#cup-a'), 'bare'), makeCup($('#cup-b'), 'test')];
    const temps = [$('#temp-a'), $('#temp-b')];
    const drops = [$('#drop-a'), $('#drop-b')];
    const strips = [$('#strip-a'), $('#strip-b')];
    const difference = $('#drop-difference');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const flaskPanel = $('#flask-panel');
    const partButtons = $$('[data-part]');
    const routeButtons = $$('[data-route]');
    const flaskButtons = $$('[data-flask]');
    const fillButtons = $$('.flask-fill button');
    const speechStatus = $('#measurements-status');
    const title = pair('Follow the Heat from a Cup', '追踪杯子散失的热量');
    const voiceLabel = pair('Read-aloud voice', '朗读声音设置');
    const noSpeech = pair('This browser couldn’t read the measurements aloud.', '此浏览器无法朗读当前数据。');
    const parts = { lid: true, sleeve: false, liner: false };
    let designed = coolingRates(parts);
    let time = 4;
    let route = 'all';
    let flaskPart = 'stopper';
    let flaskFill = 'hot';
    let playing = !motion.matches;
    let speechFailed = false;
    let frame = 0;
    const visible = new Set();

    const number = n => n.toFixed(1);
    const degree = n => `${number(n)} ${Lab.lang === 'zh' ? '℃' : '°C'}`;
    const values = () => [temperature(bare, time), temperature(designed, time)];
    const shownDrop = n => +(start - +number(n)).toFixed(1);

    function renderReadouts() {
      const [a, b] = values();
      const minutes = `${number(time)} ${Lab.lang === 'zh' ? '分钟' : 'min'}`;
      clocks.forEach(clock => { clock.textContent = minutes; });
      sliders.forEach(slider => {
        slider.value = number(time);
        slider.setAttribute('aria-valuetext', minutes);
      });
      [a, b].forEach((temp, i) => {
        temps[i].textContent = degree(temp);
        const unit = Lab.lang === 'zh' ? '℃' : '°C';
        drops[i].textContent = `${start} − ${number(temp)} = ${number(shownDrop(temp))} ${unit}`;
        strips[i].style.width = `${100 * (start - temp) / (start - room)}%`;
      });
      difference.textContent = degree(shownDrop(a) - shownDrop(b));
      paintCup(cups[0], a, bare);
      paintCup(cups[1], b, designed);
    }

    function renderPlaying() {
      const label = L(playText[playing ? 'pause' : time >= duration ? 'replay' : 'play']);
      playButtons.forEach(button => { button.textContent = label; });
      thermal.dataset.playing = playing && visible.has(thermal) && !motion.matches && !document.hidden;
    }

    function syncAnimation() {
      cancelAnimationFrame(frame);
      renderPlaying();
      if (!playing || !visible.size || document.hidden) return;
      let previous = performance.now();
      const tick = now => {
        const next = Math.min(duration, time + Math.max(0, Math.min(100, now - previous)) * 0.0008);
        const changed = number(next) !== number(time);
        previous = now;
        time = next;
        if (changed) renderReadouts();
        if (visible.has(chartElement)) chart.mark(time, ...values());
        if (time < duration) {
          frame = requestAnimationFrame(tick);
        } else {
          playing = false;
          renderPlaying();
        }
      };
      frame = requestAnimationFrame(tick);
    }

    function stopAt(value) {
      time = value;
      playing = false;
      syncAnimation();
      renderReadouts();
      chart.mark(time, ...values());
    }

    function selectRoute(key) {
      route = key;
      thermal.dataset.focus = key;
      routeButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.route === key));
      $('#route-note').textContent = L(routeNotes[key]);
    }

    function selectFlaskPart(key) {
      flaskPart = key;
      flaskPanel.dataset.active = key;
      flaskButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.flask === key));
      $('#flask-note').textContent = L(flaskNotes[key]);
    }

    function selectFlaskFill(key) {
      flaskFill = key;
      flaskPanel.dataset.fill = key;
      fillButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.fill === key));
      $('#flask-direction').textContent = L(flaskDirections[key]);
    }

    function renderDesignCopy() {
      const mask = partKeys.reduce((total, key, index) => total + (parts[key] ? 1 << index : 0), 0);
      const message = L(designCopy[mask]);
      $('#design-status').textContent = message;
      $('#curve-design').textContent = message;
    }

    function renderDesign() {
      partButtons.forEach(button => {
        const key = button.dataset.part;
        button.setAttribute('aria-pressed', parts[key]);
        cups[1].el.dataset[key] = parts[key];
      });
      designed = coolingRates(parts);
      chart.plot(designed);
      chart.mark(time, ...values());
      renderReadouts();
      renderDesignCopy();
    }

    playButtons.forEach(button => button.addEventListener('click', () => {
      if (time >= duration) time = 0;
      playing = !playing;
      syncAnimation();
      renderReadouts();
      chart.mark(time, ...values());
    }));
    $('#heat-restart').addEventListener('click', () => stopAt(0));
    sliders.forEach(slider => slider.addEventListener('input', () => stopAt(+slider.value)));
    $$('button[data-time]').forEach(button => button.addEventListener('click', () => stopAt(+button.dataset.time)));
    const partRoutes = { lid: 'top', sleeve: 'wall', liner: 'rays' };
    partButtons.forEach(button => button.addEventListener('click', () => {
      const key = button.dataset.part;
      parts[key] = !parts[key];
      selectRoute(partRoutes[key]);
      renderDesign();
    }));
    $$('[data-trial]').forEach(button => button.addEventListener('click', () => {
      const key = button.dataset.trial;
      partKeys.forEach(part => { parts[part] = part === key; });
      selectRoute(partRoutes[key]);
      stopAt(10);
      renderDesign();
      sliders[1].focus({ preventScroll: true });
      chartElement.scrollIntoView({ block: 'center' });
    }));
    routeButtons.forEach(button => button.addEventListener('click', () => selectRoute(button.dataset.route)));
    flaskButtons.forEach(button => button.addEventListener('click', () => selectFlaskPart(button.dataset.flask)));
    fillButtons.forEach(button => button.addEventListener('click', () => selectFlaskFill(button.dataset.fill)));
    $('#read-measurements').addEventListener('click', () => {
      stopAt(+number(time));
      speechFailed = !window.speechSynthesis;
      speechStatus.textContent = speechFailed ? L(noSpeech) : '';
      if (speechFailed) return;
      const [a, b] = values();
      const dropA = shownDrop(a);
      const dropB = shownDrop(b);
      const gap = number(dropA - dropB);
      const line = Lab.lang === 'zh'
        ? `经过 ${number(time)} 分钟。A 杯水温 ${number(a)} 摄氏度，B 杯 ${number(b)} 摄氏度。A 杯降了 ${number(dropA)} 摄氏度，B 杯降了 ${number(dropB)} 摄氏度。两杯的降温幅度相差 ${gap} 摄氏度。`
        : `After ${number(time)} minutes, cup A is ${number(a)} degrees Celsius and cup B is ${number(b)}. Cup A dropped ${number(dropA)} degrees and cup B dropped ${number(dropB)}. The drops differ by ${gap} degrees.`;
      Lab.speak(line);
    });

    new ResizeObserver(() => {
      chart.plot(designed);
      chart.mark(time, ...values());
    }).observe(chartElement);
    const viewObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      });
      if (visible.has(chartElement)) chart.mark(time, ...values());
      syncAnimation();
    }, { threshold: 0.12 });
    [thermal, $('.clock'), chartElement, $('.graph-controls')].forEach(el => viewObserver.observe(el));
    document.addEventListener('visibilitychange', syncAnimation);
    motion.addEventListener('change', () => {
      if (motion.matches) playing = false;
      syncAnimation();
    });

    // The catalog can reserve the route before the lesson is published in the index.
    if (!Lab.topic && $('.lab-nav .crumb')) {
      const crumb = document.createElement('span');
      crumb.className = 't';
      const name = document.createElement('span');
      name.dataset.zh = '杯子的保温';
      name.textContent = 'Cup insulation';
      crumb.append('/ ', name);
      $('.lab-nav .crumb').append(crumb);
    }

    const flaskAlt = pair(
      'An assembled flask beside a separate case, stopper, and silvered glass liner',
      '左侧是装好的保温瓶，右侧摆着拆开的外壳、瓶塞和镀银玻璃瓶胆'
    );
    const phET = $('a[data-media="phet"]');
    const flaskPhoto = $('.flask-photo img');
    Lab.onLang(() => {
      selectRoute(route);
      selectFlaskPart(flaskPart);
      selectFlaskFill(flaskFill);
      renderDesignCopy();
      renderPlaying();
      renderReadouts();
      const locale = Lab.lang === 'zh' ? 'zh_CN' : 'en';
      phET.href = `https://phet.colorado.edu/sims/html/energy-forms-and-changes/latest/energy-forms-and-changes_${locale}.html`;
      flaskPhoto.alt = L(flaskAlt);
      document.title = `${L(title)} · ${L(Lab.UI.home)}`;
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', button.dataset.lang === Lab.lang));
      [['.lab-theme', Lab.UI.theme], ['.lab-voice', voiceLabel]].forEach(([selector, copy]) => {
        const button = $(selector);
        if (!button) return;
        button.title = L(copy);
        button.setAttribute('aria-label', L(copy));
      });
      if (speechFailed) speechStatus.textContent = L(noSpeech);
    });
    renderDesign();
    const quizHost = $('#heat-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const question = $('.qtext', quizHost);
    const feedback = $('.feedback', quizHost);
    const explanation = $('.explain', quizHost);
    question.tabIndex = -1;
    feedback.tabIndex = -1;
    feedback.setAttribute('aria-describedby', 'heat-quiz-explanation');
    explanation.id = 'heat-quiz-explanation';
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus({ preventScroll: true });
      if (event.target.closest('.qnext')) question.focus();
    });

    const quizDetails = quizHost.closest('details');
    $('.lab-nav a[href="#review"]')?.addEventListener('click', () => { quizDetails.open = true; });

    const panelCopy = [
      ...Object.values(routeNotes), ...Object.values(flaskNotes), ...Object.values(flaskDirections),
      ...Object.values(playText), ...Object.values(designCopy), flaskAlt, noSpeech
    ];
    const lessonCopy = lang => $$('main [data-zh], .heat-hero [data-zh-html], .lab-nav :is(.links,.crumb) [data-zh]').map(el => {
      const html = el.dataset[lang + 'Html'];
      const value = html?.replace(/<[^>]+>/g, '') ?? el.dataset[lang];
      return value || el.textContent;
    });
    const staticTicks = [...new Set([...chartTemperatures, ...chartTimes])].map(String);
    const quizCopy = lang => {
      const { q, right, wrong, nextQ, done, again } = Lab.UI;
      const n = String(quiz.length);
      const counters = quiz.map((_, i) => q[lang].replace('{n}', i + 1).replace('{t}', n));
      const scores = Array.from({ length: quiz.length + 1 }, (_, i) => done[lang].replace('{s}', i).replace('{t}', n));
      return [
        ...quiz.flatMap(item => [item.q[lang], ...item.options.map(option => option[lang]), item.explain[lang], wrong[lang] + item.options[item.answer][lang]]),
        ...counters, ...scores, right[lang], nextQ[lang], again[lang]
      ];
    };
    const textsFor = lang => [
      ...lessonCopy(lang), ...panelCopy.map(copy => copy[lang]), ...staticTicks, ...quizCopy(lang)
    ].map(copy => [copy, lang]);
    Lab.readAll(() => textsFor(Lab.lang));
    if (Lab.collectAll) Lab.registerPool(() => ['en', 'zh'].flatMap(textsFor));
  });
})();
