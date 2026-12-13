(() => {
  'use strict';
  const pair = (en, zh) => ({ en, zh });
  const question = (en, zh, choices, answer, why, whyZh) =>
    ({ q:pair(en,zh), options:choices.map(([a,b]) => pair(a,b)), answer, explain:pair(why,whyZh) });
  window.ResonanceQuiz = [
    question('What counts as one swing vibration?', '秋千怎样摆才算振动一次？', [
      ['From one end to the other and back','从一端摆到另一端，再摆回来'],
      ['From the middle to one end','从中间摆到一端'],
      ['Any one push','推一下就算一次']
    ], 0, 'A full cycle brings the swing back to its starting place and direction.', '一次完整振动后，秋千回到起始位置，运动方向也与开始时相同。'),
    question('What is a swing’s natural frequency?', '什么是秋千的固有频率？', [
      ['The biggest swing angle','秋千能摆到的最大角度'],
      ['Its own rate of swinging when released','松手后秋千自由摆动的频率'],
      ['How hard someone pushes','推秋千用力的大小']
    ], 1, 'When you let go, the swing moves back and forth at its natural frequency.', '松手后，秋千以固有频率自由来回摆动。'),
    question('Why do well-timed pushes make the swing go higher?', '为什么合拍的推力能让秋千荡得更高？', [
      ['They cool the air','推力使空气变凉'],
      ['They make the ropes shorter','推力让秋千绳变短'],
      ['They keep adding energy to the motion','推力一次次给秋千补充能量']
    ], 2, 'Repeated pushes in step with the swing build up its motion.', '推力和秋千合拍，就能一次次给秋千补充能量。'),
    question('A spot on a standing wave stays still. What is it?', '驻波上有一个不动的点。这个点叫什么？', [
      ['An antinode','波腹'],
      ['A node','波节'],
      ['A whole wave','完整的一列波']
    ], 1, 'A node stays still. An antinode moves the most.', '波节不动。波腹振幅最大。'),
    question('Where does air barely move in a tube with one closed end?', '气柱一端封闭，哪一端的空气几乎不动？', [
      ['The closed end','封闭端'],
      ['The open end','开口端'],
      ['Both ends','两端都不动']
    ], 0, 'The closed end blocks air motion. Air can move back and forth at the open end.', '封闭端挡住空气运动。开口端的空气可以来回振动。'),
    question('What do the sand lines on a vibrating plate show?', '振动板上聚成线的沙粒标出了什么？', [
      ['The hottest parts','温度最高的地方'],
      ['The parts that move most','振幅最大的地方'],
      ['The lines that barely move','几乎不动的线']
    ], 2, 'Shaking sends grains away from moving spots. They gather along nodal lines.', '振动把沙粒从晃动明显的地方抖开。沙粒聚在波节线上。'),
    question('How did engineers calm London’s Millennium Bridge?', '工程师怎样减轻伦敦千禧桥的晃动？', [
      ['They added dampers','加装阻尼器'],
      ['They asked people to march together','让行人齐步走'],
      ['They painted the bridge','给桥重新刷漆']
    ], 0, 'The dampers turn some of the bridge’s motion energy into heat.', '阻尼器把桥晃动的一部分能量转化成热。'),
    question('What made the Tacoma Narrows Bridge twist more and more?', '什么因素让塔科马海峡大桥越扭越厉害？', [
      ['A giant swinging ball in the bridge','桥上有个摆动的大球'],
      ['Twisting and airflow reinforced each other','桥面扭转和气流相互作用，使扭转加剧'],
      ['Road paint made the bridge heavier','路面油漆让大桥变重']
    ], 1, 'The twisting deck changed the airflow. The altered airflow fed the twisting.', '桥面扭转改变了气流，变化后的气流又加剧了扭转。'),
    question('Double a rope wave’s amplitude at the same frequency. What happens to its energy?', '频率不变，绳波的振幅加倍，能量变成几倍？', [
      ['It stays the same','保持不变'],
      ['It doubles','变成 2 倍'],
      ['It becomes four times as large','变成 4 倍']
    ], 2, 'Energy scales with amplitude squared in this model. Two squared is four.', '在这个模型中，能量随振幅的平方变化。2 的平方是 4。'),
    question('What can happen when a sound matches a glass’s ringing pitch?', '声音的音高与玻璃杯的振动音高一致时，可能发生什么？', [
      ['The glass can vibrate strongly','玻璃杯可能明显振动'],
      ['The glass grows taller','玻璃杯会长高'],
      ['The sound becomes light','声音会变成光']
    ], 0, 'A matching frequency can feed energy into the glass’s vibration.', '频率相合时，声音能不断给玻璃杯的振动补充能量。'),
    question('What helps calm the tower in the model?', '在模型中，什么能让高楼晃得更小？', [
      ['A ball that can swing at a suitable rate','能以合适频率摆动的大球'],
      ['A ball welded to the roof','焊死在楼顶的大球'],
      ['A ball that blocks the windows','挡住窗户的大球']
    ], 0, 'The moving ball drives dampers that take energy out of the sway.', '大球摆动时带动阻尼装置，减少高楼晃动的能量。')
  ];
})();
