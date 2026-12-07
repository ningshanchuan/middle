(() => {
  'use strict';
  const texts = [];
  const pair = (en, zh) => {
    const item = {en, zh};
    texts.push(item);
    return item;
  };
  const instruments = [
    {
      id: 'guzheng', name: pair('Guzheng', '古筝'), color: '#d79765',
      hint: pair('Tap a string or sweep across several.', '点拨一根弦，或划过几根弦。'),
      caption: pair('Find the bridges, the little supports under each string.', '找找琴码，也就是托住每根弦的小支架。'),
      technique: pair('Try more · Bend a note', '再试试：按弦变音'),
      why: pair('Plucking sets a string vibrating. Press left of its bridge to tighten it and raise the pitch.', '拨动琴弦，弦就会振动。按压琴码左侧的弦，弦绷得更紧，音就升高。'),
      icon: 'M2 16L5 8H21L18 16ZM7 10H18M6 12H17M5 14H16'
    },
    {
      id: 'pipa', name: pair('Pipa', '琵琶'), color: '#b98669',
      hint: pair('Pluck once. Then try turning one note into a ripple.', '先拨一下，再试着让一个音连成一串。'),
      caption: pair('Follow the four strings past the raised ridges called frets.', '顺着四根弦看。弦下凸起的小横条叫琴品。'),
      technique: pair('Try more · Tremolo', '再试试：轮指'),
      why: pair('One pluck fades quickly. In a tremolo, fingers take turns plucking to keep the note flowing.', '拨一下，声音很快就会变弱。轮指时，几个手指轮流拨弦，声音就连起来了。'),
      icon: 'M15 3l-5 9c-2-1-5 0-6 3-1 3 1 5 4 6s6-1 7-4l-1-3 5-9M8 18L17 4'
    },
    {
      id: 'erhu', name: pair('Erhu', '二胡'), color: '#b78fb7',
      hint: pair('Drag the bow sideways, or tap Draw a bow.', '把弓左右拖动，也可以点“拉一弓”。'),
      caption: pair('Look for the bow hair between the two strings.', '找找穿在两根弦之间的弓毛。'),
      technique: pair('Try more · Slide a finger', '再试试：滑动手指'),
      why: pair('The bow keeps a string vibrating. Sliding a finger changes the length that vibrates.', '琴弓让弦持续振动。手指滑动会改变振动的弦长。'),
      icon: 'M11 3v17m3-17v17m-4 0h6v2h-6zM3 14h18M3 12l18 2'
    },
    {
      id: 'dizi', name: pair('Dizi', '笛子'), color: '#73a995',
      hint: pair('Tap the bamboo flute or press Blow a note.', '点一下竹笛，或点“吹一声”。'),
      caption: pair('Find the pale circle. It’s a thin cover called a membrane.', '找找浅色的小圆片。它是一层薄膜，叫笛膜。'),
      technique: pair('Try more · Holes and membrane', '再试试：指孔和笛膜'),
      why: pair('Air vibrates inside the bamboo. A thin membrane called dimo adds a bright buzz.', '空气在竹管里振动。薄薄的笛膜也跟着振动，让音色更亮，带一点嗡鸣。'),
      icon: 'M2 10h20v5H2zM5 10v5M9 12.5h.1m3-.0h.1m3-.0h.1m3-.0h.1'
    },
    {
      id: 'percussion', name: pair('Drum & gong', '锣鼓'), color: '#ccab66',
      hint: pair('Tap the drum or gong to strike it.', '点一下鼓或锣，听听它的声音。'),
      caption: pair('Watch the stretched drumhead on the left and the metal gong on the right.', '看看左边绷紧的鼓皮和右边的金属锣面。'),
      technique: pair('Try more · Compare the strikes', '再试试两种敲击声'),
      why: pair('A strike makes the drumhead or metal vibrate. The gong keeps ringing after the hit.', '敲击让鼓皮或锣面振动。锣敲过以后，还会响上一会儿。'),
      icon: 'M2 12c0-4 9-4 9 0v6c0 3-9 3-9 0zM2 12c0 3 9 3 9 0m7-7a4 4 0 1 0 .1 0'
    }
  ];
  // The first choice in each comparison predicts the modeled result.
  const trials = {
    guzheng: [
      pair('Press the string left of its bridge. Will the note rise or fall?', '按下琴码左边的弦，音会升高还是降低？'),
      pair('Rise', '升高'), pair('Fall', '降低'),
      pair('Watch the bend. Pressing makes the string tighter, and the pitch rises.', '看弦被按弯了。弦绷得更紧，音就升高了。')
    ],
    pipa: [
      pair('What will make one note seem to last longer?', '怎样让一个音听起来更长？'),
      pair('Quick repeated plucks', '快速连拨'), pair('One pluck', '只拨一下'),
      pair('Each quick pluck takes over as the last fades. This technique is called tremolo.', '前一个音还没消失，下一个就接上了。琵琶的这种技法叫轮指。')
    ],
    erhu: [
      pair('Slide toward the bridge. Will the note rise or fall?', '手指朝琴码滑，音会升高还是降低？'),
      pair('Rise', '升高'), pair('Fall', '降低'),
      pair('The finger leaves less string to vibrate. The note slides higher.', '手指往下滑，振动的弦变短了，音就滑高了。')
    ],
    dizi: [
      pair('Turn off the buzz. Will the sound get smoother or change pitch?', '关掉笛膜的嗡鸣，声音会更柔和，还是音高会变？'),
      pair('Smoother sound', '声音更柔和'), pair('Different pitch', '音高变化'),
      pair('The pitch stays put in this demo. The vibrating membrane adds the bright buzz.', '在这个演示里，音高不变。明亮的嗡鸣来自振动的笛膜。')
    ],
    percussion: [
      pair('Which sound will ring longer?', '哪个声音会持续得更久？'),
      pair('Gong', '锣'), pair('Drum', '鼓'),
      pair('In our pair, the gong keeps vibrating longer. That’s the ring you hear.', '这两件乐器里，锣面振动得更久，余音也更长。')
    ]
  };

  // Marker 1 lies near the bridge on the right.
  const hui = [[1,8], [1,6], [1,5], [1,4], [1,3], [2,5], [1,2], [3,5], [2,3], [3,4], [4,5], [5,6], [7,8]];
  const huiLabels = hui.map((_, i) => pair('Marker ' + (i + 1), '第 ' + (i + 1) + ' 徽'));
  const huiFacts = hui.map(([part, whole], i) => pair(
    huiLabels[i].en + ' · ' + part + '/' + whole + ' of the string from the right. Watch ' + whole + ' sections vibrate.',
    huiLabels[i].zh + ' · 从右端量，在全弦的 ' + part + '/' + whole + ' 处。看弦分成 ' + whole + ' 段振动。'
  ));

  const message = {
    unavailable: pair('Sound is unavailable here. Follow the animation or read the clues.', '这里暂时无法播放声音。你可以看动画，或读文字线索。'),
    bend: pair('Press left of the bridge', '按琴码左侧的弦'),
    bendWhy: pair('Pluck, then move the pressure slider while the note rings.', '拨弦后，趁声音还在，拖动滑块改变按弦力度。'),
    slide: pair('Finger position', '手指位置'),
    slidePlay: pair('Play a slide', '拉一个滑音'),
    strum: pair('Sweep the strings', '扫过琴弦'),
    pluck: pair('Pluck', '拨弦'),
    tremolo: pair('Play tremolo', '试试轮指'),
    bow: pair('Draw a bow', '拉一弓'),
    blow: pair('Blow a note', '吹一声'),
    fingerHoles: pair('Uncover a hole. The open hole nearest the mouth sets this model’s pitch.', '放开一个指孔试试。这个模型按离吹孔最近的开孔来定音高。'),
    membrane: pair('Membrane buzz', '笛膜嗡鸣'),
    drum: pair('Strike drum', '敲鼓'),
    gong: pair('Strike gong', '敲锣'),
    roll: pair('Play a drum roll', '打一串鼓点'),
    open: pair('The full string vibrates. Now try a light touch.', '整根弦在振动。接下来试试轻碰弦。'),
    higher: pair('You found a harmonic! Touch at 1/2 and both halves vibrate twice as fast.', '找到泛音了！轻触全弦的 1/2 处，两半弦振动的频率是空弦的两倍。'),
    retry: pair('Hear the higher note? A touch at 1/2 makes both halves vibrate twice as fast. That’s a harmonic.', '听，音变高了。轻触全弦的 1/2 处，两半弦振动的频率是空弦的两倍。这个音叫泛音。'),
    addErhu: pair('The beat stays steady. The blend of the two instruments is part of the musical texture.', '拍子没变。两件乐器怎样配合，就是音乐织体的一部分。'),

    mixEmpty: pair('All layers are off. Turn one on to hear it.', '所有声部都已关闭。打开一个就能听到声音。'),
    solo: pair('Dizi plays the five-note tune alone.', '笛子独奏一段由五种音组成的旋律。'),
    silk: pair('Market street', '热闹的集市'),
    silkNote: pair('Inspired by Jiangnan silk-and-bamboo music. Hear dizi and erhu play different versions of one tune.', '灵感来自江南丝竹。听笛子和二胡怎样给同一段旋律添上不同细节。'),
    quiet: pair('River at night', '夜晚的河边'),
    quietNote: pair('Inspired by guqin solos. Listen to the notes fade into the spaces between them.', '灵感来自古琴独奏。听琴声慢慢淡去，也听音与音之间的留白。'),
    playMix: pair('Play loop', '播放循环'),
    stopMix: pair('Stop loop', '停止循环'),
    clip: pair('Play mystery clip', '听神秘录音'),
    stopClip: pair('Stop clip', '停止录音'),
    listenError: pair('The clip couldn’t play. Try again or read the sound clue.', '录音暂时播不了。可以重试，或看看文字线索。'),

    next: pair('Next clip', '下一段'),
    finish: pair('Finish listening', '完成挑战'),
    win: pair('★ You matched all four recordings to their instruments.', '★ 挑战完成！四段录音的乐器都找到了。'),
    watch: pair('Watch performance ↗', '去看演出 ↗'),
    movieCredit: pair('Ding Yi Music Company · YouTube', '鼎艺团 · YouTube')
  };
  const notes = [1, 2, 3, 5, 6].map((note, i) => pair(note + ' · ' + ['Do', 'Re', 'Mi', 'Sol', 'La'][i], '简谱 ' + note));
  const holes = Array.from({length: 6}, (_, i) => pair('Hole ' + (i + 1), '第 ' + (i + 1) + ' 孔'));
  const guqin = pair('Guqin', '古琴');
  const commons = 'https://commons.wikimedia.org/wiki/File:';
  const rounds = [
    {
      instrument: 'erhu', source: commons + '%E4%BA%8C%E6%B3%89%E6%98%A0%E6%9C%88.ogg', seconds: 10,
      clue: pair('A long note glides in pitch. The player draws hair across strings.', '长音在滑动。演奏者用弓毛擦过琴弦。'),
      fix: pair('Listen for the long, sliding notes of a bowed string.', '留意弓弦乐器拉出的长音和滑音。'),
      fact: pair('Erhu. A moving bow carries the long notes in “Moon Reflected in Erquan Spring.”', '是二胡。《二泉映月》里的长音是拉弓拉出来的。'),
      credit: pair('Moon Reflected in Erquan Spring · Zhang Peijian, recorded by David290', '《二泉映月》· 张沛坚演奏，David290 录音'),
      license: 'CC BY-SA 4.0', terms: 'https://creativecommons.org/licenses/by-sa/4.0/'
    },
    {
      instrument: 'pipa', source: 'https://freesound.org/people/xserra/sounds/162087/', seconds: 8,
      clue: pair('Quick, clear plucks come from a pear-shaped instrument with frets.', '声音短促清脆，来自一件梨形的、有琴品的弹拨乐器。'),
      fix: pair('Listen for sharp attacks. Each pluck starts a new sound.', '听一听每个音清脆的开头。每拨一下，就有一个新音。'),
      fact: pair('Pipa. Fingers give these strings a bright, quick attack.', '是琵琶。手指拨弦时，每个音的开头都短促清亮。'),
      credit: pair('Pipa recital at the Central Conservatory of Music, Beijing · recorded by xserra', '中央音乐学院琵琶演奏会片段 · xserra 录音'),
      license: 'CC BY 4.0', terms: 'https://creativecommons.org/licenses/by/4.0/'
    },
    {
      instrument: 'dizi', source: 'https://freesound.org/people/CarlosCarty/sounds/427849/', seconds: 8,
      clue: pair('A breathy note has a bright edge. Air moves through a bamboo tube.', '气息声里带着明亮的音色。气流穿过一根竹管。'),
      fix: pair('Listen for the airy sound of breath and the bright buzz.', '留意气流声，还有那一点明亮的嗡鸣。'),
      fact: pair('Dizi. Air in the tube and the vibrating membrane give it that color.', '是笛子。竹管里的空气和笛膜一起振动，形成这种音色。'),
      credit: pair('Dizi solo · performed and recorded by Carlos Carty', '笛子独奏片段 · Carlos Carty 演奏并录音'),
      license: 'CC BY 4.0', terms: 'https://creativecommons.org/licenses/by/4.0/'
    },
    {
      instrument: 'guqin', source: commons + 'Jiu_Kuang.ogg', seconds: 10,
      clue: pair('The player plucks a seven-string instrument with thirteen small markers.', '演奏者拨动一件有七根弦、十三个徽位的乐器。'),
      fix: pair('Listen for rounded plucks. Think back to the string with thirteen markers.', '听听圆润的拨弦声。想一想哪件乐器有十三个徽位。'),
      fact: pair('Guqin. Listen for the space between the plucks in this recording of “Jiu Kuang.”', '是古琴。听听这段《酒狂》中，拨弦之后留下的空隙。'),
      credit: pair('Jiu Kuang on guqin · performed by Charlie Huang', '古琴曲《酒狂》演奏片段 · Charlie Huang'),
      license: 'CC BY 2.5', terms: 'https://creativecommons.org/licenses/by/2.5/'
    }
  ];
  const roundLabels = rounds.map((_, i) => pair('Clip ' + (i + 1) + ' of ' + rounds.length, '第 ' + (i + 1) + ' 段，共 ' + rounds.length + ' 段'));
  const movies = [
    {
      id: '_GN2AFgClyw', image: 'erhu.jpg', page: 'Erhu_playing.jpg',
      title: pair('Moon Reflected in Erquan Spring', '《二泉映月》'),
      prompt: pair('Follow Wang Guotong’s bow. Can you spot the other hand sliding during one stroke?', '观察王国潼的运弓。能找到运弓时另一只手的滑动吗？'),
      alt: pair('An erhu player holds the bow across the two strings.', '二胡演奏者把弓横在两根弦之间。'),
      credit: pair('Erhu photo · WANGYIFAN2024 · CC0', '二胡照片 · WANGYIFAN2024 · CC0')
    },
    {
      id: '7owbeGbTYVg', image: 'pipa.jpg', page: 'Pipa_MET_DP216711.jpg',
      title: pair('Ambush from Ten Sides', '《十面埋伏》'),
      prompt: pair('Watch Chua Yew Kok’s plucking hand. Can you spot a burst of repeated notes?', '观察蔡友国拨弦的手。能找到一串快速重复的音吗？'),
      alt: pair('A Met Museum pipa with a pear-shaped wooden body.', '纽约大都会艺术博物馆收藏的梨形木身琵琶。'),
      credit: pair('Pipa photo · The Metropolitan Museum of Art · CC0', '琵琶照片 · 纽约大都会艺术博物馆 · CC0')
    },
    {
      id: 'O6g4ftLXR4A', image: 'dizi.jpg', page: 'Dizi_players_in_a_Chinese_orchestra.jpg',
      title: pair('Walking the Street', '《行街》'),
      prompt: pair('Listen for a shared tune. Which players add little details around it?', '找一找大家都在奏的旋律。哪些乐器在旋律上添了些小变化？'),
      alt: pair('Dizi players sit beside a sheng player in a Chinese orchestra.', '民族乐团的笛子演奏者坐在笙演奏者旁边。'),
      credit: pair('Dizi section photo · Office of the President, Taiwan · CC BY 2.0', '笛子声部照片 · 台湾地区总统府 · CC BY 2.0')
    }
  ];

  const quiz = [
    [pair('How does a dizi start a note?', '笛子的音是怎样吹响的？'), [
      pair('Air vibrates in the tube.', '管内空气振动。'), pair('A bow moves across a string.', '弓擦过琴弦。'), pair('A stick hits a metal plate.', '鼓槌敲在金属板上。')
    ], pair('Blowing across the mouth hole sets the air inside the tube vibrating.', '向吹孔边缘吹气，竹管内的空气就会振动。')],
    [pair('Which pair mainly uses plucked strings?', '哪一组乐器主要靠拨弦发声？'), [
      pair('Guzheng and pipa', '古筝和琵琶'), pair('Erhu and dizi', '二胡和笛子'), pair('Drum and gong', '鼓和锣')
    ], pair('The guzheng and pipa both sound when fingers set their strings vibrating.', '手指拨动古筝或琵琶的弦，弦振动就会发声。')],
    [pair('Touch a guqin string lightly at its midpoint as you pluck. What do you hear?', '拨古琴时轻触弦的正中，会听到什么？'), [
      pair('A harmonic with twice the open string’s frequency', '频率是空弦音两倍的泛音'), pair('A note with half the open string’s frequency', '频率是空弦音一半的音'), pair('The same sound as the open string', '和空弦一样高的音')
    ], pair('The midpoint stays nearly still. The two halves vibrate twice as fast.', '弦的中点几乎不动，弦的两半振动快了一倍。')],
    [pair('Why do the 1/3 and 2/3 guqin markers give the same pitch?', '为什么轻触 1/3 和 2/3 处，古琴发出的音一样高？'), [
      pair('Both are still spots in the same three-part pattern.', '两处都是三段振动中几乎不动的点。'), pair('Both are the midpoint.', '两处都在弦的正中。'), pair('Both make the whole string vibrate as one section.', '两处都让整根弦作为一段振动。')
    ], pair('Either touch brings out the harmonic with three vibrating sections.', '无论轻触哪一处，都会凸显弦分成三段振动时的泛音。')],
    [pair('What happens when you press left of a guzheng bridge after plucking?', '拨响古筝后，按压琴码左边的弦，会怎样？'), [
      pair('The string tightens and pitch rises.', '弦绷紧，音升高。'), pair('The string loosens and pitch falls.', '弦变松，音降低。'), pair('The pitch stays the same.', '音高不变。')
    ], pair('Extra tension makes the string vibrate faster. You hear the pitch bend up.', '弦绷得更紧，振动更快，音就往上滑。')],
    [pair('What changes if erhu joins the dizi at the same tempo?', '二胡加入笛子的旋律，速度不变。什么会变？'), [
      pair('The texture has another layer.', '织体多了一层。'), pair('The beat automatically gets faster.', '拍子会自动变快。'), pair('The tune must stop.', '旋律一定会停下来。')
    ], pair('Texture is how the musical layers fit together. Adding a layer changes that blend.', '织体是不同声部组合的方式。多一个声部，声音的层次就变了。')],
    [pair('Which clue best suggests a bowed erhu?', '哪个听觉线索最像拉奏的二胡？'), [
      pair('A long string note that can glide smoothly', '一个能平滑滑动的弦乐长音'), pair('A short thump from a drumhead', '鼓皮发出的短促闷响'), pair('A metallic ring after a strike', '敲击后金属的余响')
    ], pair('A bow keeps the note going. A sliding finger can change its pitch smoothly.', '拉弓能让声音持续，手指滑动能让音高平滑变化。')],
    [pair('How can a pipa player make one note seem to flow?', '琵琶怎样把一个音奏得连绵不断？'), [
      pair('Repeat quick plucks in a tremolo.', '用轮指快速反复拨弦。'), pair('Strike the soundboard once.', '敲一下琴面。'), pair('Blow across a mouth hole.', '对着吹孔吹气。')
    ], pair('One pluck fades, and the next arrives quickly. The notes seem to flow together.', '拨弦后，声音会变弱。下一个音很快接上，听起来连绵不断。')],
    [pair('What moves after you strike a gong?', '敲锣之后，什么在振动？'), [
      pair('The metal surface', '金属锣面'), pair('A stretched string', '绷紧的琴弦'), pair('A stretched drumhead', '绷紧的鼓皮')
    ], pair('The metal keeps vibrating after the mallet bounces away. That makes the ringing tail.', '锣槌弹开后，锣面还在振动，所以还能听见余音。')],
    [pair('Which part gives a dizi its bright buzz?', '笛子的嗡鸣声主要来自哪里？'), [
      pair('The thin membrane', '薄薄的笛膜'), pair('A bridge under the strings', '琴弦下面的琴码'), pair('A metal plate', '金属板')
    ], pair('Air in the tube sets the thin membrane vibrating. That adds the buzz.', '竹管里的空气带动薄薄的笛膜振动，于是音色多了一点嗡鸣。')]
  ].map(([q, options, explain]) => ({q, options, answer: 0, explain}));

  window.ChineseEnsemble = {pair, texts, instruments, trials, hui, huiLabels, huiFacts, message, notes, holes, guqin, rounds, roundLabels, movies, quiz};
})();
