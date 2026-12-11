const pair = (en, zh) => ({ en, zh });

export const quiz = [
  {
    q: pair('Why might the same street music be noise in a library?', '同一段街头音乐，为什么在图书馆里可能成了噪声？'),
    options: [
      pair('It can interrupt reading.', '它可能打扰阅读。'),
      pair('It always has a higher pitch indoors.', '它在室内的音调一定更高。'),
      pair('It stops being a vibration when it enters.', '它一进室内就不再是振动产生的声音。')
    ],
    answer: 0,
    explain: pair('Whether a sound counts as noise can depend on the listener and what they are doing.', '一种声音是不是噪声，要看它是否妨碍听者正在做的事。')
  },
  {
    q: pair('Which change tackles noise at its source?', '哪种做法是在声源处控制噪声？'),
    options: [
      pair('Put a wall between a machine and a listener.', '在机器和听者之间加一道墙。'),
      pair('Replace a rattling fan with a quieter one.', '把嘎嘎作响的风扇换成更安静的风扇。'),
      pair('Give the listener hearing-protection earmuffs.', '给听者戴上防噪声耳罩。')
    ],
    answer: 1,
    explain: pair('The fan is the source. A quieter fan sends out less sound in the first place.', '风扇是声源。换一台安静的风扇，声音从一开始就小了。')
  },
  {
    q: pair('A wall shields the library steps. Why can people near the wall’s end still hear traffic clearly?', '声屏障挡住了通向图书馆台阶的直达声。为什么靠近屏障末端的人还能清楚听见车流声？'),
    options: [
      pair('Sound travels only through the wall.', '声音只能穿过屏障。'),
      pair('Waves stop as soon as they meet the wall.', '声波一碰到屏障就消失了。'),
      pair('Sound can travel around the end.', '声音可以绕过屏障末端。')
    ],
    answer: 2,
    explain: pair('Some paths go past the end of the wall. Waves also spread around the edge by diffraction.', '有些声音经过屏障末端时没有被挡住。声波还会因衍射绕过屏障边缘。')
  },
  {
    q: pair('How can you fairly compare quieter traffic with a noise wall at the library?', '怎样公平比较降低车流声和加装声屏障这两种办法在图书馆前的效果？'),
    options: [
      pair('Measure both layouts at the same spot.', '两种方案都在同一地点测量。'),
      pair('Measure one at the road and one at the library.', '一种在路边测，另一种在图书馆前测。'),
      pair('Compare how high the waves look on a drawing.', '只比较图上波峰画得多高。')
    ],
    answer: 0,
    explain: pair('Distance and position change the reading. Keep the receiver in the same spot to compare the layouts.', '距离和位置都会影响读数。把声级计留在同一个测点，才能比较两种方案。')
  },
  {
    q: pair('A sound wave keeps the same frequency. Its pressure peaks grow taller. What usually changes?', '一列声波的频率不变，声压波形的波峰变高。听起来通常有什么变化？'),
    options: [
      pair('The pitch drops.', '音调变低了。'),
      pair('The sound gets louder.', '声音更响了。'),
      pair('The pitch rises.', '音调变高了。')
    ],
    answer: 1,
    explain: pair('Taller peaks mean greater amplitude. At the same frequency, greater amplitude usually sounds louder. The pitch stays the same.', '波峰变高，表示振幅变大。频率相同时，振幅越大，声音通常越响。音调仍然一样。')
  },
  {
    q: pair('What happens to the reflections when the library adds absorbing panels?', '图书馆装上吸声板后，反射声会怎样变化？'),
    options: [
      pair('The reflections become higher in pitch.', '反射声的音调变高。'),
      pair('The reflections become stronger.', '反射声变强。'),
      pair('Less sound energy bounces back.', '反射回来的声能减少。')
    ],
    answer: 2,
    explain: pair('The panels absorb some wave energy and turn it into heat. The reflected wave is weaker.', '吸声板吸收部分声能，并把它转化为热。反射回来的声波就弱了。')
  },
  {
    q: pair('Which setting gives nearly the same sound exposure as 80 dB for 20 minutes?', '哪种情况与 80 分贝、20 分钟的声音暴露量最接近？'),
    options: [
      pair('83 dB for 10 minutes', '83 分贝，10 分钟'),
      pair('83 dB for 20 minutes', '83 分贝，20 分钟'),
      pair('80 dB for 10 minutes', '80 分贝，10 分钟')
    ],
    answer: 0,
    explain: pair('An extra 3 dB roughly doubles sound intensity. Halving the time brings the exposure back to nearly the same amount.', '声级升高 3 分贝，声强约加倍。时间减半，两次暴露量就接近了。')
  },
  {
    q: pair('At a very loud event, which choice reduces the sound reaching your ears?', '在声音很响的活动现场，哪种做法能减少到达人耳的声音？'),
    options: [
      pair('Stand beside a loudspeaker.', '站在音箱旁边。'),
      pair('Move farther from the speakers and wear well-fitted earplugs.', '离音箱远一些，并戴好合适的耳塞。'),
      pair('Stand close to a speaker and listen for the lowest notes.', '靠近音箱，听音调最低的声音。')
    ],
    answer: 1,
    explain: pair('Sound generally spreads and weakens with distance. Well-fitted earplugs also let less sound reach your ears.', '声音传播时会扩散，离声源越远，声级通常越低。戴好合适的耳塞也能减少进入耳朵的声音。')
  }
];
