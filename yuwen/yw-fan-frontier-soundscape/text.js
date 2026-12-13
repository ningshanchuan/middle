window.FanFrontierText = (() => {
  const words = [];
  const pair = (en, zh) => {
    const entry = { en, zh };
    words.push(entry);
    return entry;
  };
  const line = (source, pinyin, translation, note, frame) => ({ source, pinyin: pinyin.split(' '), translation, note, frame });
  const lines = [
    line('塞下秋来风景异，', 'sài xià qiū lái fēng jǐng yì',
      pair('Autumn on the frontier brings a different scene.', '秋天到了，边塞的景色与别处不同。'),
      pair('The “frontier” here is the northwestern borderland of the Song dynasty.', '塞下指边塞，这里是北宋的西北边地。'), 0),
    line('衡阳雁去无留意。', 'héng yáng yàn qù wú liú yì',
      pair('Geese head toward Hengyang with no wish to stay.', '大雁向衡阳飞去，没有停留的意思。'),
      pair('An old story says geese fly south as far as Hengyang in Hunan.', '相传北雁秋天南飞，飞到湖南衡阳。'), 0),
    line('四面边声连角起，', 'sì miàn biān shēng lián jiǎo qǐ',
      pair('All around, frontier sounds rise and join the horns.', '四面响起边地的声音，和号角声连成一片。'),
      pair('“All around” places the sounds on every side. “Join” links the frontier sounds and the horns. Wind is another possible sound.', '“四面”写声音从周围传来。“角”指军中号角。“连”把边声和号角声写在一起。边声还可能包括风声。'), 1),
    line('千嶂里，', 'qiān zhàng lǐ',
      pair('Amid steep ridges,', '在层层山峰之间，'),
      pair('The word zhàng means a steep ridge or peak that stands like a screen.', '嶂指像屏障一样直立的山峰。'), 2),
    line('长烟落日孤城闭。', 'cháng yān luò rì gū chéng bì',
      pair('smoke trails in the sunset. The gates of the lone fort are shut.', '长烟升起，太阳西沉，孤城的门关上了。'),
      pair('“Shut” describes the gates. The line gives no sound for them.', '“闭”写的是城门关上。这句没有写关门的声音。'), 2),
    line('浊酒一杯家万里，', 'zhuó jiǔ yī bēi jiā wàn lǐ',
      pair('A cup of cloudy wine. Home is ten thousand li away.', '端着一杯浊酒，想起远在万里之外的家。'),
      pair('“One cup” brings the view close. Li is a unit of distance. “Ten thousand li” means home is very far away.', '“一杯”写手边的酒。里是长度单位。“万里”在这里形容家乡遥远。'), 3),
    line('燕然未勒归无计。', 'yān rán wèi lè guī wú jì',
      pair('Yanran remains uncarved. There is no plan for going home.', '还未立下守边之功，现在也无法打算回家。'),
      pair('Carving at Yanran refers to an earlier victory inscription. See the story below.', '燕然刻石是一个记功的典故。下文有典故的来历。'), 3),
    line('羌管悠悠霜满地，', 'qiāng guǎn yōu yōu shuāng mǎn dì',
      pair('A Qiang pipe sounds on and on. Frost covers the ground.', '羌管声久久回荡，地上铺满了霜。'),
      pair('“On and on” describes a lingering sound. “Frost” describes the ground. The poem leaves the player’s location open.', '“悠悠”写声音绵长。“霜满地”写眼前的景色。词中没有交代吹羌管的人在哪里。'), 4),
    line('人不寐，', 'rén bù mèi',
      pair('People lie awake.', '人们无法入睡。'),
      pair('The word mèi means “to sleep.” Here we turn our attention to the people lying awake.', '寐是睡的意思。这里把视线转到未眠的人。'), 5),
    line('将军白发征夫泪。', 'jiāng jūn bái fà zhēng fū lèi',
      pair('The general’s white hair. The soldiers’ tears.', '将军头发花白，出征的士兵流下眼泪。'),
      pair('Two images sit side by side. Both suggest the strain of being far from home.', '白发和泪并列，让人想到守边的辛劳和思乡的愁绪。'), 5)
  ];

  const frames = [
    { at:0, line:1, icon:'M2 10q4-6 9 0 4-6 10-6M8 13q3-4 6-1 4-4 7-3', label:pair('Geese','大雁'), title:pair('Geese over the frontier','边地上空的大雁'),
      note:pair('The geese head south. The poem gives no call or wing sound.', '大雁向南飞去。词中没有写雁叫或振翅的声音。') },
    { at:3, line:2, icon:'M2 7v4h3l8 4V3L5 7ZM17 6q4 3 0 6m2-9q7 6 0 12', label:pair('Horns','号角'), title:pair('Horns rise on all sides','四面的号角声'),
      note:lines[2].note, tone:'horn' },
    { at:7.5, line:4, icon:'M2 15V6h4V3h4v3h4V3h4v3h4v9Zm8 0v-4a2 2 0 0 1 4 0v4', label:pair('Gate','孤城'), title:pair('The fort closes at sunset','落日下的孤城'),
      note:pair('The orange light stands for the sunset. The poem leaves the fort’s exact location open.', '橙色的光表现词中的落日。词中没有写明孤城的位置。') },
    { at:11.5, line:5, icon:'M5 4h14q0 9-7 9T5 4Zm3 11h8', label:pair('Cup','浊酒'), title:pair('A cup near at hand','手边的一杯浊酒'),
      note:lines[5].note },
    { at:15.5, line:7, icon:'M2 7q4-5 8-1t7 0 5-2M2 12q4-5 8-1t7 0 5-2', label:pair('Pipe','羌管'), title:pair('A pipe on frosty ground','霜夜里的羌管声'),
      note:lines[7].note, tone:'pipe' },
    { at:20, line:9, icon:'M12 3q-6 7-5 10a5 5 0 0 0 10 0q1-3-5-10Z', label:pair('Tears','白发与泪'), title:pair('Two faces in the night','夜里未眠的人'),
      note:pair('The tear comes from the last line. The poem leaves the soldier unnamed.', '泪取自最后一句。词中没有指明是哪位士兵在流泪。') }
  ];

  const markers = [
    { symbol:'≈', label:pair('Frontier sounds','边声'),
      clue:pair('Compare “all around” in the first stanza. Frontier sounds fill the scene there.', '对照上片的“四面”。边声在那里从各处响起。') },
    { symbol:'◖', label:pair('Signal horn','号角'),
      clue:pair('Compare “join the horns.” This is a sound made by people.', '对照上片的“连角起”。号角声是人吹出来的。') },
    { symbol:'♫', label:pair('Qiang pipe','羌管'),
      clue:pair('Compare “on and on” in the frost scene. That line names the instrument.', '对照写霜的那句。“羌管”点出了乐器，“悠悠”写声音绵长。') },
    { symbol:'◇', label:pair('Viewpoint shift','视角转近'),
      clue:pair('Compare “a cup” at the start of the second stanza. That is where the view first moves closer.', '对照下片开头的“一杯”。从这里起，视线拉近到手边。') },
    { symbol:'↗', label:pair('Far away','远处'),
      clue:pair('“Ten thousand li” puts home far away. The cup is close enough to hold.', '“万里”把家放在远处。“一杯”写的是手边的酒。') }
  ];

  const pauses = [
    { label:pair('After “lie awake”','停在“人不寐”后'),
      before:pair('People lie awake.','人们无法入睡。'),
      after:pair('The general’s white hair. The soldiers’ tears.','将军的白发，出征士兵的泪。'),
      note:pair('The pause comes after “People lie awake.” Read the white hair and tears together after the pause.', '先读出大家都没有睡，再把白发和泪连着读出来。') },
    { label:pair('After “white hair”','停在“将军白发”后'),
      before:pair('People lie awake. The general’s white hair.','人们无法入睡。将军的白发。'),
      after:pair('The soldiers’ tears.','出征士兵的泪。'),
      note:pair('The pause draws attention to the general’s hair. The soldiers’ tears follow.', '长停顿先让人留意将军的白发。停顿过后，才读到士兵的泪。') }
  ];
  const versions = [
    { label:pair('Two images','并列两个画面'), quote:'The general’s white hair. The soldiers’ tears.',
      note:pair('Two short phrases keep the details side by side, as in the Chinese line.', '两个短语保留了原句的并列写法。白发和泪各占一句。') },
    { label:pair('A full sentence','写成一个完整的句子'), quote:'The general’s hair is white, and the soldiers weep.',
      note:pair('“Is” and “weep” give the line two verbs. “Weep” makes the soldiers’ action explicit.', '英文加了“is”和“weep”两个动词。“Weep”直接写出了士兵在哭。') }
  ];
  const ui = {
    play:pair('Play','播放'), pause:pair('Pause','暂停'), soundOn:pair('Sound on','开启音效'), soundOff:pair('Mute sounds','关闭音效'),
    score:pair('Choose a scene from the poem','选择词中的场景'), markerGroup:pair('Sound and viewpoint markers','声音和视角标记'),
    cupAndHome:pair('Cup nearby · home far away','一杯在手 · 家在远处'),
    scenePreview:pair('The matching scene is selected above.','上方已切到对应场景。'),
    marked:pair('Marker placed. Read the line note to compare it with the marker.','标记已放好。读原句下的注释，再和标记对照。'),
    empty:pair('All markers cleared.','标记已清除。'),
    cancelled:pair('Marker selection cleared.','已取消选择标记。'),
    recite:pair('Read the original aloud','朗读原词'), stop:pair('Stop reading','停止朗读'),
    noSound:pair('Scene audio is unavailable. The arcs and text show the same cues.','现在无法播放音效。可以看弧线和文字。'),
    noSpeech:pair('Reading stopped. You can read the original below.','朗读已停止。下方可读原词。'),
    stopPause:pair('Stop replay','停止重放'),
    pauseGroup:pair('Place the long pause','选择长停顿的位置'), pauseImages:pair('Two closing images','结尾的两个画面'),
    longPause:pair('long pause','长停顿'), versionGroup:pair('Compare English translations','对照两种英译'),
    portrait:pair('Fan Zhongyan in a woodcut from Sancai Tuhui','《三才图会》木刻版画中的范仲淹'),
    standard:pair('Chinese Language Arts · Grade 9, Volume 2, Unit 3 · Georgia 8.T.T.4','统编语文九年级下册第三单元 · 佐治亚州 8.T.T.4')
  };

  const quiz = [
    { q:pair('What does “frontier sounds” (biānshēng) mean here?','上片的“边声”指什么？'), answer:1,
      options:[pair('Only the geese overhead','只指空中的雁叫'),pair('A range of sounds on the frontier','边塞一带的各种声音'),pair('The gate closing by itself','城门自行关上的声音'),pair('The words of the general','将军说话的声音')],
      explain:pair('The phrase covers sounds typical of the frontier. The line also names the horns.', '“边声”泛指边地特有的声音。“角”点出与边声相连的号角声。') },
    { q:pair('Which detail is directly named in both stanzas? Think of the two sound lines.','上下片的两处声音描写，都明确写到了什么？'), answer:2,
      options:[pair('The listener’s exact distance','听者离声源的距离'),pair('The sound of a gate','城门的声音'),pair('A sound made by an instrument','乐器发出的声音'),pair('The sound of birds','鸟叫声')],
      explain:pair('The first stanza names horns. The second names a Qiang pipe.','上片点出了号角，下片点出了羌管。') },
    { q:pair('Which line first brings the viewpoint close to the people at the fort?','哪句先把视线拉近到守边人身边？'), answer:0,
      options:[pair('A cup of cloudy wine. Home is ten thousand li away.','浊酒一杯家万里，'),pair('Amid steep ridges,','千嶂里，'),pair('Geese head toward Hengyang.','衡阳雁去无留意。'),pair('All around, frontier sounds rise and join the horns.','四面边声连角起，')],
      explain:pair('The cup starts the second stanza. It shifts attention to someone longing for home.','下片开头写手边的酒，接着写对远方家乡的思念。') },
    { q:pair('What does the Yanran allusion suggest here?','“燕然未勒”的典故在这里表达了什么？'), answer:3,
      options:[pair('The geese have arrived at the mountain.','大雁已飞到燕然山。'),pair('The Song fort stands on Mount Yanran.','这座孤城就在燕然山。'),pair('The general wants to learn to carve.','将军想学刻石。'),pair('The frontier duty remains unfinished.','守边的任务尚未完成。')],
      explain:pair('An earlier victory was carved in stone at Yanran. “Uncarved” suggests that success is still ahead.','古人曾在燕然山刻石记功。这里借“未勒”写守边任务还未完成。') },
    { q:pair('Which word tells us how the Qiang pipe sounds?','哪个词写出了羌管声的特点？'), answer:1,
      options:[pair('Frost','霜'),pair('On and on','悠悠'),pair('Awake','不寐'),pair('Lone','孤')],
      explain:pair('“On and on” suggests that the sound lingers. “Frost” describes what the ground looks like.', '“悠悠”写声音绵长。同一句中的霜是眼睛看到的。') },
    { q:pair('What does a long pause after “the general’s white hair” emphasize first?','在“将军白发”后作较长的停顿，会先突出哪个细节？'), answer:2,
      options:[pair('The geese above the fort','孤城上空的大雁'),pair('The soldiers’ tears','征夫落下的泪'),pair('The general’s white hair','将军的白发'),pair('The ringing of the horns','四面的号角声')],
      explain:pair('The pause holds attention on the general. The image of the soldiers follows.','长停顿使听者先留意将军的白发，随后才听到士兵的泪。') },
    { q:pair('Which translation places the final two images side by side?','哪种英译保留了末句两个画面并列的样子？'), answer:0,
      options:[pair('The general’s white hair. The soldiers’ tears.','The general’s white hair. The soldiers’ tears.（将军的白发。士兵的泪。）'),pair('Everyone at the fort was tired.','Everyone at the fort was tired.（城里的人都累了。）'),pair('Home lay ten thousand li away.','Home lay ten thousand li away.（家远在万里之外。）'),pair('The sky darkened above the fort.','The sky darkened above the fort.（孤城上空暗下来了。）')],
      explain:pair('The two short phrases keep both details in the Chinese line: white hair and tears.','这一译法用两个短语分别写白发和泪，保留了原文的两个细节。') },
    { q:pair('What can the landscape illustration help a reader see?','这幅边塞示意图能帮助读者弄清什么？'), answer:3,
      options:[pair('Where the Qiang pipe player stood','吹羌管的人站在哪里'),pair('How the Song fort actually looked','宋代那座孤城的真实样子'),pair('How loud the horn was','号角的实际音量'),pair('How the poem moves from dusk to night','词中的场景怎样由黄昏转到夜晚')],
      explain:pair('The poem describes sunset and frost. The people lying awake suggest it is nighttime.','词中写了落日和霜。“人不寐”让人想到此时已是夜里。') }
  ];
  return { words, lines, frames, markers, pauses, versions, ui, quiz };
})();
