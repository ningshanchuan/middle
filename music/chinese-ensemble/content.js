(() => {
  'use strict';
  const texts = [];
  const pair = (en, zh) => {
    const item = {en, zh};
    texts.push(item);
    return item;
  };
  const localize = (en, zh) => ({en, zh});
  const instruments = [
    {
      id: 'guzheng', name: pair('Guzheng', '古筝'), color: '#d79765',
      hint: pair('Tap a string or sweep across several.', '点拨一根弦，或划过几根弦。'),
      caption: pair('Find the bridges, the little supports under each string.', '找找琴码，也就是托住每根弦的小支架。'),
      icon: 'M2 16L5 8H21L18 16ZM7 10H18M6 12H17M5 14H16'
    },
    {
      id: 'pipa', name: pair('Pipa', '琵琶'), color: '#b98669',
      hint: pair('Pluck once, then try a tremolo to hear a series of quick plucks.', '先拨一下，再试试轮指，听连续快拨的声音。'),
      caption: pair('Follow the four strings past the raised ridges called frets.', '顺着四根弦看。弦下凸起的小横条叫琴品。'),
      icon: 'M15 3l-5 9c-2-1-5 0-6 3-1 3 1 5 4 6s6-1 7-4l-1-3 5-9M8 18L17 4'
    },
    {
      id: 'erhu', name: pair('Erhu', '二胡'), color: '#b78fb7',
      hint: pair('Drag the bow sideways, or tap Draw a bow.', '把弓左右拖动，也可以点“拉一弓”。'),
      caption: pair('Look for the bow hair between the two strings.', '找找穿在两根弦之间的弓毛。'),
      icon: 'M11 3v17m3-17v17m-4 0h6v2h-6zM3 14h18M3 12l18 2'
    },
    {
      id: 'dizi', name: pair('Dizi', '笛子'), color: '#73a995',
      hint: pair('Tap the bamboo flute or press Blow a note.', '点一下竹笛，或点“吹一声”。'),
      caption: pair('Find the pale circle. It’s a thin cover called a membrane.', '找找浅色的小圆片。它是一层薄膜，叫笛膜。'),
      icon: 'M2 10h20v5H2zM5 10v5M9 12.5h.1m3-.0h.1m3-.0h.1m3-.0h.1'
    },
    {
      id: 'percussion', name: pair('Drum & gong', '锣鼓'), color: '#ccab66',
      hint: pair('Tap the drum or gong to strike it.', '点一下鼓或锣，听听它的声音。'),
      caption: pair('Watch the stretched drumhead on the left and the metal gong on the right.', '看看左边绷紧的鼓皮和右边的金属锣面。'),
      icon: 'M2 12c0-4 9-4 9 0v6c0 3-9 3-9 0zM2 12c0 3 9 3 9 0m7-7a4 4 0 1 0 .1 0'
    }
  ];
  const mechanics = {
    guzheng: {
      title: pair('How pressing a guzheng string changes its pitch', '古筝的按弦变音'),
      why: pair('A pluck sets the string vibrating. Pressing beside its bridge increases tension, the pull that keeps it tight.', '拨弦让琴弦振动。按压琴码左侧，弦的张力增大，也就是弦绷得更紧。'),
      labels: [
        [pair('Left of the bridge', '琴码左侧'), pair('Press to tighten the string.', '按下去，弦会绷得更紧。')],
        [pair('Right of the bridge', '琴码右侧'), pair('Pluck this side to start the note.', '在这一侧拨出声音。')]
      ],
      example: pair('Play a note, then slide from 0% to 100%. In this model the pitch rises two semitones.', '先拨一下，再把按弦力度从 0% 调到 100%。模型的音高会升两个半音。'),
      world: pair('A semitone is one piano-key step. Guzheng players bend notes between these steps for a singing sound.', '半音是钢琴相邻两键之间的音程。古筝演奏者能在键与键之间滑音，像歌声一样。')
    },
    pipa: {
      title: pair('How does tremolo keep the sound going?', '轮指怎样让声音延续？'),
      why: pair('One pluck fades quickly. In a tremolo, fingers take turns plucking before each sound dies away.', '只拨一下，声音很快变弱。轮指时，前一个音还没消失，下一个音就接上。'),
      labels: [
        [pair('Four strings', '四根弦'), pair('Fingers set them vibrating.', '手指拨动弦，让弦振动。')],
        [pair('Raised frets', '凸起的琴品'), pair('Pressing here shortens the vibrating string.', '在这里按弦，振动的弦就变短。')]
      ],
      example: pair('Play tremolo for 12 quick plucks, about a tenth of a second apart.', '点“试试轮指”，听十二次快拨。每两次拨弦约隔十分之一秒。'),
      world: pair('Older relatives of the pipa came from West and Central Asia. Watch pipa tremolo in the performance gallery.', '琵琶的早期同类乐器来自西亚和中亚。到演出展区看看琵琶轮指。')
    },
    erhu: {
      title: pair('The bow keeps the sound going', '琴弓让音延续'),
      why: pair('The moving bow keeps feeding energy into the string. Slide a finger toward the bridge to shorten it.', '运弓不断给琴弦补充能量。手指朝琴码滑动，振动的弦就变短。'),
      labels: [
        [pair('Bow hair', '弓毛'), pair('Runs between the two strings.', '穿在两根弦之间。')],
        [pair('Finger to bridge', '手指到琴码'), pair('A shorter vibrating length gives a higher pitch.', '这一段弦越短，音就越高。')]
      ],
      example: pair('Set the finger to 0%, bow, then set it to 100% and bow again. The model rises seven semitones.', '把手指位置调到 0%，拉一弓。再调到 100% 拉一弓。模型的音高会升七个半音。'),
      world: pair('Listen to “Moon Reflected in Erquan Spring” for long notes that slide in pitch.', '听《二泉映月》时，留意哪些长音的音高会滑动。')
    },
    dizi: {
      title: pair('What do the dizi’s tube and membrane do?', '竹管和笛膜各起什么作用？'),
      why: pair('Blow across the mouth hole to make the air inside vibrate. Opening a finger hole can shorten that air column.', '气流吹过吹孔边缘，管内空气振动。放开指孔，可以让振动的空气柱变短。'),
      labels: [
        [pair('Pale membrane', '浅色笛膜'), pair('A thin film that vibrates and adds a buzz.', '薄膜跟着管内空气振动，带来嗡鸣。')],
        [pair('Six finger holes', '六个指孔'), pair('Open holes help set the pitch.', '指孔的开合能改变音高。')]
      ],
      example: pair('With all holes covered, uncover hole 1. The model jumps up an octave. Toggle the membrane to compare timbres.', '先盖住所有指孔，再放开第 1 孔。模型升高一个八度。开关笛膜嗡鸣，听听音色的变化。'),
      world: pair('Xinmeng Luan and colleagues studied how the dizi’s tube, holes, and membrane shape its sound.', 'Xinmeng Luan 和同事用声学实验研究竹管、指孔和笛膜怎样塑造笛声。')
    },
    percussion: {
      title: pair('The sounds of the drum and gong', '鼓声和锣声'),
      why: pair('When you strike a drum or gong, its surface vibrates. The sound slowly fades after the strike.', '敲下去，鼓皮或锣面就会振动。敲击之后，声音慢慢减弱。'),
      labels: [
        [pair('Drumhead · left', '鼓皮 · 左'), pair('Stretched skin gives a short thump.', '绷紧的鼓皮发出短促的鼓声。')],
        [pair('Metal gong · right', '锣面 · 右'), pair('The metal continues to ring.', '金属锣面继续振动，留下一段余声。')]
      ],
      example: pair('Strike each once. The model’s gong rings for about two seconds, several times longer than the drum.', '各敲一下。模型里的锣响约两秒，比鼓长好几倍。'),
      world: pair('Chinese orchestras use percussion for rhythmic accents. Hear how one gong strike can hang over several drumbeats.', '民族乐团用打击乐器突出重拍。一声锣响能盖过好几下鼓点。')
    }
  };

  // Marker 1 lies near the bridge on the right.
  const hui = [[1,8], [1,6], [1,5], [1,4], [1,3], [2,5], [1,2], [3,5], [2,3], [3,4], [4,5], [5,6], [7,8]];
  const huiLabels = hui.map((_, i) => pair('Marker ' + (i + 1), '第 ' + (i + 1) + ' 徽'));
  const huiFacts = hui.map(([part, whole], i) => pair(
    huiLabels[i].en + ' · ' + part + '/' + whole + ' from the right. ' + whole + ' vibrating sections.',
    huiLabels[i].zh + ' · 从右端量 ' + part + '/' + whole + '，弦分成 ' + whole + ' 段振动。'
  ));

  const message = {
    unavailable: pair('Sound is unavailable here. Follow the animation or read the description.', '这里暂时无法播放声音。你可以看动画，或读文字说明。'),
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

    mixEmpty: pair('All layers are off. Turn one on to hear it.', '所有声部都已关闭。打开一个就能听到声音。'),
    solo: pair('Dizi plays the five-note tune alone.', '笛子独奏一段由五种音组成的旋律。'),
    silk: pair('Market street', '热闹的集市'),
    silkNote: pair('Inspired by Jiangnan silk-and-bamboo music. Hear dizi and erhu play different versions of one tune.', '灵感来自江南丝竹。听笛子和二胡怎样给同一段旋律添上不同细节。'),
    quiet: pair('River at night', '夜晚的河边'),
    quietNote: pair('Inspired by guqin solos. Listen to the notes fade into the spaces between them.', '灵感来自古琴独奏。听琴声慢慢淡去，也听音与音之间的留白。'),
    playMix: pair('Play loop', '播放循环'),
    stopMix: pair('Stop loop', '停止循环'),
    clip: pair('Play recording', '播放录音'),
    stopClip: pair('Stop clip', '停止录音'),
    listenError: pair('The clip couldn’t play. Try again or read the sound description.', '录音暂时播不了。可以重试，或看看声音说明。'),

    watch: pair('Watch performance ↗', '去看演出 ↗'),
    movieCredit: localize('Ding Yi Music Company · YouTube', '鼎艺团 · YouTube')
  };
  const notes = [1, 2, 3, 5, 6].map((note, i) => pair(note + ' · ' + ['Do', 'Re', 'Mi', 'Sol', 'La'][i], '简谱 ' + note));
  const holes = Array.from({length: 6}, (_, i) => pair('Hole ' + (i + 1), '第 ' + (i + 1) + ' 孔'));
  const guqin = pair('Guqin', '古琴');
  const commons = 'https://commons.wikimedia.org/wiki/File:';
  const rounds = [
    {
      instrument: 'erhu', source: commons + '%E4%BA%8C%E6%B3%89%E6%98%A0%E6%9C%88.ogg', seconds: 10,
      clue: pair('A long note glides in pitch. The player draws hair across strings.', '长音在滑动。演奏者用弓毛擦过琴弦。'),
      fact: pair('A moving bow carries the long notes in “Moon Reflected in Erquan Spring.”', '《二泉映月》里的长音是运弓拉出来的。'),
      credit: localize('Moon Reflected in Erquan Spring · Zhang Peijian, recorded by David290', '《二泉映月》· 张沛坚演奏，David290 录音'),
      license: 'CC BY-SA 4.0', terms: 'https://creativecommons.org/licenses/by-sa/4.0/'
    },
    {
      instrument: 'pipa', source: 'https://freesound.org/people/xserra/sounds/162087/', seconds: 8,
      clue: pair('Quick, clear plucks come from a pear-shaped instrument with frets.', '声音短促清脆，来自一件梨形的、有琴品的弹拨乐器。'),
      fact: pair('Each pluck gives the pipa a bright, quick attack.', '手指拨弦时，每个音的开头都短促清亮。'),
      credit: localize('Pipa recital at the Central Conservatory of Music, Beijing · recorded by xserra', '中央音乐学院琵琶演奏会片段 · xserra 录音'),
      license: 'CC BY 4.0', terms: 'https://creativecommons.org/licenses/by/4.0/'
    },
    {
      instrument: 'dizi', source: 'https://freesound.org/people/CarlosCarty/sounds/427849/', seconds: 8,
      clue: pair('Listen for a buzz in the breathy sound. Air moves through a bamboo tube.', '笛声里有气息声和嗡鸣。气流穿过一根竹管。'),
      fact: pair('Listen for the bright buzz from the vibrating membrane.', '听听笛膜振动带来的清亮嗡鸣。'),
      credit: localize('Dizi solo · performed and recorded by Carlos Carty', '笛子独奏片段 · Carlos Carty 演奏并录音'),
      license: 'CC BY 4.0', terms: 'https://creativecommons.org/licenses/by/4.0/'
    },
    {
      instrument: 'guqin', source: commons + 'Jiu_Kuang.ogg', seconds: 10,
      clue: pair('The player plucks a seven-string instrument with thirteen small markers.', '演奏者拨动一件有七根弦、十三个徽位的乐器。'),
      fact: pair('In “Jiu Kuang,” listen for the space between the plucks.', '在《酒狂》中，听听拨弦之后留下的空隙。'),
      credit: localize('Jiu Kuang on guqin · performed by Charlie Huang', '古琴曲《酒狂》演奏片段 · Charlie Huang'),
      license: 'CC BY 2.5', terms: 'https://creativecommons.org/licenses/by/2.5/'
    }
  ];
  const movies = [
    {
      id: '_GN2AFgClyw', image: 'erhu.jpg', page: 'Erhu_playing.jpg',
      title: pair('Moon Reflected in Erquan Spring', '《二泉映月》'),
      prompt: pair('Follow Wang Guotong’s bow. Watch the other hand slide in the same stroke.', '观察王国潼的运弓。看另一只手怎样在运弓时滑动。'),
      alt: localize('An erhu player holds the bow across the two strings.', '二胡演奏者把弓横在两根弦之间。'),
      credit: localize('Erhu photo · WANGYIFAN2024 · CC0', '二胡照片 · WANGYIFAN2024 · CC0')
    },
    {
      id: '7owbeGbTYVg', image: 'pipa.jpg', page: 'Pipa_MET_DP216711.jpg',
      title: pair('Ambush from Ten Sides', '《十面埋伏》'),
      prompt: pair('Watch Chua Yew Kok’s fingers take turns on the strings.', '观察蔡友国的手指怎样轮流拨弦。'),
      alt: localize('A Met Museum pipa with a pear-shaped wooden body.', '纽约大都会艺术博物馆收藏的梨形木身琵琶。'),
      credit: localize('Pipa photo · The Metropolitan Museum of Art · CC0', '琵琶照片 · 纽约大都会艺术博物馆 · CC0')
    },
    {
      id: 'O6g4ftLXR4A', image: 'dizi.jpg', page: 'Dizi_players_in_a_Chinese_orchestra.jpg',
      title: pair('Walking the Street', '《行街》'),
      prompt: pair('Follow the flute, then the strings. Listen for different details in the same tune.', '先听笛子，再听弦乐器。留意同一段旋律里的不同细节。'),
      alt: localize('Dizi players sit beside a sheng player in a Chinese orchestra.', '民族乐团的笛子演奏者坐在笙演奏者旁边。'),
      credit: localize('Dizi section photo · Office of the President, Taiwan · CC BY 2.0', '笛子声部照片 · 台湾地区总统府 · CC BY 2.0')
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

  window.ChineseEnsemble = {pair, texts, instruments, mechanics, hui, huiLabels, huiFacts, message, notes, holes, guqin, rounds, movies, quiz};
})();
