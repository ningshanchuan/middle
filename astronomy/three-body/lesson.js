window.ThreeBodyLesson = (() => {
  'use strict';

  const L = (en, zh) => ({ en, zh });
  const presets = {
    spatial: {
      name: L('Spatial braid', '立体辫状轨道'),
      story: L('Three stars follow paths that wind around one another in space. They return to their starting positions and velocities. This is Li and Liao’s orbit O₃(1.0).', '三颗星在空间中交错盘绕，然后回到各自的初始位置与速度。这是李晓明和廖世俊发现的 O₃(1.0) 轨道。'),
      duration: 6.831622036284445, span: 0.97, rate: 1.25, arrowTime: 0.42
    },
    kozai: {
      name: L('Von Zeipel–Lidov–Kozai cycles', '冯·蔡佩尔–利多夫–古在循环'),
      story: L('A distant star tugs on a tilted inner pair. Over many orbits, the inner path stretches into a narrower ellipse as the angle between the two orbits usually shrinks. Then the pattern reverses. Watch e and i below.', '远处的第三颗星牵引着倾斜的内侧双星。经过多圈运行，内轨道变得更扁长，两条轨道平面之间的夹角通常会减小。之后两种变化又会反转。请观察下方的 e 和 i。'),
      duration: 175, span: 2.9, rate: 12, trailInterval: 0.14, arrowTime: 0.75
    },
    inclined: {
      name: L('Inclined chaos', '倾斜轨道上的混沌'),
      story: L('Three bodies start with a sideways push and cross the reference plane at different angles. Enable Butterfly mode to see a tiny offset grow through their encounters.', '三个天体从带有侧向速度的起点出发，以不同角度穿过参考平面。开启蝴蝶模式，观察微小偏移如何在交会中被放大。'),
      duration: 28, span: 2.45, rate: 4.4, arrowTime: 0.43
    },
    moon: {
      name: L('Sun–Earth–Moon', '太阳、地球与月球'),
      story: L('The Moon’s orbit starts tilted 5.145° to the ecliptic. Follow Earth and pick Edge-on to see the Moon cross the plane. The line joining the crossings turns under the Sun’s pull. In nature, one turn takes about 18.6 years.', '月球轨道起初与黄道面夹角为 5.145°。跟随地球并选择侧视，可以看到月球穿过黄道面。两个交点的连线在太阳引力作用下缓慢转动。在真实的月球轨道上，转一圈约需 18.6 年。'),
      duration: 0.49, span: 0.9, rate: 0.55, arrowTime: 0.35
    },
    choreography: {
      name: L('Spatial choreography', '立体编舞轨道'),
      story: L('All three stars take turns tracing one closed curve through space. This is orbit O₂₃₁(1.0) from Li and Liao’s study.', '三颗星在空间中轮流沿同一条闭合曲线运行。这是李晓明和廖世俊研究中的 O₂₃₁(1.0) 轨道。'),
      duration: 82.638396171, span: 1.3, rate: 8, arrowTime: 0.42
    },
    eight: {
      name: L('Figure-eight choreography', '8 字形编舞轨道'),
      story: L('Three equal masses take turns on one figure eight, found by Moore in 1993 and proved in 2000.', '三颗等质量的星轮流沿同一个 8 字形运行。摩尔于 1993 年发现它，2000 年这一解得到证明。'),
      duration: 6.32591398, span: 0.73, rate: 1.7, arrowTime: 0.38
    },
    butterfly: {
      name: L('Butterfly I', '蝴蝶 I'),
      story: L('The three stars pass close to one another. Their paths look like butterfly wings. This is one of the orbits Šuvakov and Dmitrašinović found in 2013.', '三颗星会近距离交会，画出的轨迹像蝴蝶的翅膀。这是舒瓦科夫与德米特拉希诺维奇在 2013 年发现的轨道之一。'),
      duration: 6.23564136316479, span: 0.96, rate: 1.6, arrowTime: 0.45
    },
    moth: {
      name: L('Moth III', '飞蛾 III'),
      story: L('The stars follow paths with several loops before returning to their starting positions and velocities.', '三颗星沿着带有几个环的轨道运行，最后回到各自的初始位置，速度也恢复到初始值。'),
      duration: 25.8406180475758, span: 1.03, rate: 4.8, arrowTime: 0.4
    },
    yin: {
      name: L('Yin-yang I', '阴阳 I'),
      story: L('Two curling lobes wind past one another in this 2013 equal-mass orbit.', '这条于 2013 年发现的等质量三体轨道形成相互盘绕的两瓣曲线。'),
      duration: 10.9625630756217, span: 1, rate: 2.4, arrowTime: 0.38
    },
    triangle: {
      name: L('Lagrange triangle', '拉格朗日三角形'),
      story: L('An equilateral triangle rotates and can stay nearly equilateral after a small nudge when one body dominates.', '等边三角形整体旋转。当一个天体远重于另外两个时，轻轻挪动一个天体，三角形仍可接近等边。'),
      duration: 2 * Math.PI / Math.sqrt(1.02), span: 0.77, rate: 2.8, arrowTime: 0.42
    },
    euler: {
      name: L('Euler’s collinear orbit', '欧拉共线轨道'),
      story: L('Three bodies stay on one rotating line in this exact arrangement, which is unstable to small disturbances.', '在这组精确的初始条件下，三个天体始终位于同一条旋转直线上，微小扰动就可能破坏这种排列。'),
      duration: 2 * Math.PI / Math.sqrt(1.25), span: 0.83, rate: 2, arrowTime: 0.4
    },
    trojan4: {
      name: L('Jupiter Trojan · L4', '木星特洛伊小行星 · L4'),
      story: L('A tiny asteroid rocks around a point 60° ahead of Jupiter as both orbit the Sun.', '小行星与木星一起绕太阳运行，并在木星前方 60° 的 L4 点附近来回摆动。'),
      duration: 90, span: 0.79, rate: 9, arrowTime: 0.44
    },
    trojan5: {
      name: L('Jupiter Trojan · L5', '木星特洛伊小行星 · L5'),
      story: L('Another group of Trojans rocks around a point 60° behind Jupiter.', '另一群特洛伊小行星在木星后方 60° 的 L5 点附近来回摆动。'),
      duration: 90, span: 0.79, rate: 9, arrowTime: 0.44
    },
    burrau: {
      name: L('Pythagorean escape', '勾股三体逃逸'),
      story: L('Released from rest in a 3–4–5 triangle, three bodies encounter one another until one escapes and two stay paired.', '三个天体从边长为 3、4、5 的三角形顶点静止释放，多次交会后，一颗逃离，另外两颗成为双星。'),
      duration: 85, span: 2.35, rate: 7, arrowTime: 0.37
    },
    burrauCollision: {
      name: L('Burrau 3–4–5 with collisions', '勾股三体 3–4–5 碰撞实验'),
      story: L('The model starts with Burrau’s three stars at rest and sets their radii so you can see them in the diagram. Two stars touch and merge on the first close pass. Watch the remaining pair approach again and compare the energy readings each time.', '模拟从勃劳的三个静止天体出发，把半径设为在图上可见的大小。第一次近距离交会时，两颗星会相碰并合并。观察剩下的两颗星再次靠近，并比较每次合并前后的能量读数。'),
      duration: 4.3, span: 2.35, rate: 0.6, arrowTime: 0.37, collision: true
    },
    equalTriangle: {
      name: L('Equal-mass triangle', '等质量三角形'),
      story: L('Three equal masses can rotate as a perfect triangle, but a small nudge grows and distorts it.', '三个等质量天体可以保持等边三角形旋转，但小小的初始偏移会放大，使三角形变形。'),
      duration: 2 * Math.PI / Math.sqrt(3), span: 0.67, rate: 2.8, arrowTime: 0.39
    }
  };

  const quiz = [
    {
      q: L('Two stars move twice as far apart. How strong is their gravitational pull now?', '两颗星的间距变为两倍，引力变为原来的多少？'),
      options: [L('One quarter as strong', '四分之一'), L('One half as strong', '二分之一'), L('Twice as strong', '两倍'), L('Just as strong', '大小相同')],
      answer: 0,
      explain: L('Newtonian gravity weakens with the square of distance. Doubling distance divides the pull by four.', '牛顿引力的大小与距离的平方成反比。距离加倍，引力变为四分之一。')
    },
    {
      q: L('What stays constant in an isolated three-body model when the bodies only interact through gravity?', '在一个与外界隔绝的三体模型里，如果天体之间只有引力作用，哪些量应该保持不变？'),
      options: [L('Every body’s speed', '每个天体的速率'), L('Total energy and total momentum', '总能量与总动量'), L('Every separation', '任意两个天体之间的距离'), L('Each body’s kinetic energy', '每个天体的动能')],
      answer: 1,
      explain: L('Gravity exchanges energy and momentum within the system while the totals are conserved.', '引力可以在系统内部重新分配能量与动量，系统的总能量和总动量守恒。')
    },
    {
      q: L('What do the three bodies do in the figure-eight choreography?', '在 8 字形编舞轨道中，三个天体怎样运动？'),
      options: [L('They make three separate circles', '分别沿三个不同的圆运行'), L('They keep an equilateral triangle', '保持等边三角形'), L('They take turns along the same path', '轮流沿同一条轨道运行'), L('One escapes after a single pass', '一次交会后就有一颗逃离')],
      answer: 2,
      explain: L('They share one curve and pass through its crossing at different times.', '它们沿同一条曲线运行，在不同的时刻经过交叉点。')
    },
    {
      q: L('What must repeat for an orbit to be periodic?', '周期轨道中的哪些量必须重复？'),
      options: [L('The color of each body', '每个天体的颜色'), L('The camera angle', '观察角度'), L('Only the fastest body’s position', '只有最快天体的位置'), L('All bodies’ positions and velocities', '所有天体的位置和速度')],
      answer: 3,
      explain: L('When the complete state repeats, the same gravity equations can carry it through another cycle.', '当完整的状态重复时，同样的引力方程会让系统再次经历同一个周期。')
    },
    {
      q: L('Why can the two butterfly runs follow very different paths?', '为什么蝴蝶模式中的两次模拟可能走出很不一样的轨道？'),
      options: [L('A tiny difference in their starts can grow', '起点的微小差别可以逐渐放大'), L('The copy uses weaker gravity', '对照模拟的引力较弱'), L('The clock runs backward in one copy', '其中一次模拟的时间倒流'), L('The viewing angle changes the forces', '观察角度改变了引力')],
      answer: 0,
      explain: L('A chaotic system can amplify tiny differences even though both runs follow the same laws.', '混沌系统能放大起点的微小差别，即使两次模拟遵循完全相同的规律。')
    },
    {
      q: L('The gap rises from one millionth to one ten-thousandth. How many times larger is it?', '间距从百万分之一增到万分之一，扩大到原来的多少倍？'),
      options: [L('Ten times', '十倍'), L('One hundred times', '一百倍'), L('One thousand times', '一千倍'), L('Two times', '两倍')],
      answer: 1,
      explain: L('That is two decades on the log scale. Each decade multiplies the gap by ten.', '在对数刻度上，它跨过两格，每升一格，间距变为原来的十倍。')
    },
    {
      q: L('Which circular Lagrange triangle can stay close to its original shape after a small nudge?', '轻轻挪动一个天体后，哪种圆形拉格朗日轨道仍能接近原来的三角形？'),
      options: [L('The triangle with three equal masses', '三个天体质量相同的三角形'), L('Any triangle with three equal sides', '任何等边三角形'), L('The triangle with one much heavier body', '一颗天体远重于另外两颗的三角形'), L('Only a triangle that is standing still', '只有静止的三角形')],
      answer: 2,
      explain: L('A sufficiently dominant mass allows small disturbances to stay small. The equal-mass triangle is unstable.', '一个天体足够重时，微小扰动可以保持很小。三个天体等质量的三角形不稳定。')
    },
    {
      q: L('Where do Jupiter’s Trojan groups travel?', '木星的两群特洛伊小行星在哪里运行？'),
      options: [L('At the center of Jupiter', '木星中心'), L('Around the Moon', '绕月球运行'), L('On the far side of the Sun from Jupiter', '太阳背对木星的一侧'), L('Near points 60° ahead of and behind Jupiter', '木星前方和后方各 60° 的点附近')],
      answer: 3,
      explain: L('The leading group stays near L4 and the trailing group stays near L5 as they orbit the Sun.', '两群小行星都绕太阳运行，前面一群留在 L4 附近，后面一群留在 L5 附近。')
    },
    {
      q: L('Two stars merge in this model. Which quantity stays the same through the merge?', '在这个模型中，两颗星相撞合并。哪个量在合并前后保持不变？'),
      options: [L('The sum of their speeds', '两颗星的速率之和'), L('Their total linear momentum', '两颗星的总线动量'), L('Their total kinetic energy', '两颗星的总动能'), L('The number of stars', '恒星的数量')],
      answer: 1,
      explain: L('The merged star carries the vector sum of both stars’ momenta.', '合并后的恒星带有原来两颗星动量的矢量和。')
    },
    {
      q: L('What happens to the kinetic energy of the stars’ motion toward one another when they merge?', '两颗星相撞合并时，它们相对运动的动能去了哪里？'),
      options: [L('It becomes internal energy such as heat', '转化为热等形式的内能'), L('It all becomes motion of the new star', '全都变成新恒星整体运动的动能'), L('It becomes extra momentum', '变成额外的动量'), L('It doubles', '变成原来的两倍')],
      answer: 0,
      explain: L('The two stars move together after contact. In the model, the kinetic energy of their relative motion becomes heat.', '两颗星相碰后作为一个整体运动。在模型中，它们相对运动的动能转化为热。')
    }
  ];

  const groups = {
    twinListen: ['twinGuide', 'logGuide', 'limitGuide'],
    probeListen: ['probeGuide', 'probeModel', 'pointHint', 'probeResult', 'relayText', 'relayTwo', 'lucyText'],
    formulaListen: ['stepText', 'conservationText', 'collisionModel'],
    orbitListen: ['binaryText', 'chaosText', 'stabilityText'],
    realListen: ['tripleGuide', 'hierarchyText', 'alphaText', 'novelText', 'stellarCollision']
  };
  const plain = html => {
    const template = document.createElement('template');
    template.innerHTML = html;
    return template.content.textContent;
  };
  const translations = node => L(
    node.dataset.en ?? plain(node.dataset.enHtml ?? node.innerHTML),
    node.dataset.zh ?? plain(node.dataset.zhHtml ?? node.innerHTML)
  );
  const groupText = (ids, lang) => ids.map(id => translations(document.getElementById(id))[lang]).join(' ');

  function registerNarration(dynamicText) {
    const pairs = words => ['en', 'zh'].flatMap(lang => words.filter(word => word[lang]).map(word => [word[lang], lang]));
    // Lab.quiz registers its own items. Keep credits and changing readouts
    // outside the recording inventory, including after pinyin is enabled.
    const nodes = [...document.querySelectorAll('main [data-zh], main [data-zh-html], #threeHero [data-zh], #threeHero [data-zh-html]')]
      .filter(node => !node.closest('a, [data-noread], [data-read-live]'));
    const rows = pairs([...nodes.map(translations), ...Object.values(presets).flatMap(p => [p.name, p.story]), ...dynamicText]);
    for (const ids of Object.values(groups)) {
      for (const lang of ['en','zh']) rows.push([groupText(ids,lang),lang]);
    }
    const unique = new Map(rows.map(row=>[row[1]+'|'+Lab.speechNorm(row[0]),row]));
    Lab.readAll(()=>[...unique.values()]);
  }

  Lab.ready(() => {
    Lab.quiz(document.getElementById('orbitQuiz'), quiz, { count: quiz.length });
    for (const [id, paragraphs] of Object.entries(groups)) {
      document.getElementById(id).addEventListener('click', () => Lab.speak(groupText(paragraphs, Lab.lang)));
    }
  });

  return { L, presets, registerNarration, play: L('Play', '播放'), pause: L('Pause', '暂停') };
})();
