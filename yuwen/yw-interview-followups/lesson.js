const interviewPair = (en, zh) => ({ en, zh });
const interviewOpening = interviewPair(
  'What did you notice when you tested the model bridge?',
  '您试开模型桥时，注意到了什么？'
);
const interviewClues = [
  {
    phrase: interviewPair('The deck wouldn’t lift.', '桥面抬不起来。'),
    gap: interviewPair('“Wouldn’t lift” tells us the result. The missing detail is what Lin saw during the test.', '「抬不起来」只说了结果。还可以追问，林乔试开时看见了什么。'),
    time: 15,
    neutral: {
      question: interviewPair('What did you see when you tried the switch?', '一按开关，您看见了什么？'),
      answer: interviewPair('The motor turned. One brass pin beside the hinge was jammed sideways.', '电机转了。铰链旁有一枚铜销歪着卡住了。'),
      note: interviewPair('The question leaves the cause open. Lin describes a moving motor and a pin stuck at an angle.', '问题给原因留了余地。林乔说出了两处所见：电机在转，铜销歪着卡住了。'),
      quote: interviewPair('“One brass pin beside the hinge was jammed sideways,” said conservator Lin Qiao.', '修复师林乔说：「铰链旁有一枚铜销歪着卡住了。」'),
      paraphrase: interviewPair('Conservator Lin Qiao saw a brass pin wedged at an angle beside the model’s hinge.', '修复师林乔看到，模型的铰链旁有一枚铜销斜着卡住了。'),
      checked: interviewPair('Lin Qiao and the inspection note describe a jammed brass pin beside the model bridge’s hinge.', '林乔的回答和故障观察单都提到，模型桥铰链旁有一枚铜销卡住了。'),
      record: 0
    },
    leading: {
      question: interviewPair('The motor was broken, wasn’t it?', '是电机坏了，对吧？'),
      answer: interviewPair('No. I saw the motor turning when I tried the switch.', '不是。我按开关时看见电机在转。'),
      note: interviewPair('The guess steers Lin toward the motor. A turning motor can still have a fault. The stuck pin never comes up in this exchange.', '猜测把话题引向电机。电机在转也可能有故障。这段对话没有提到卡住的铜销。'),
      quote: interviewPair('“I saw the motor turning when I tried the switch,” said Lin Qiao.', '林乔说：「我按开关时看见电机在转。」'),
      paraphrase: interviewPair('Lin Qiao saw the motor turn when she tried the switch.', '林乔说，她试开时看见电机在转。'),
      checked: interviewPair('Lin Qiao and the inspection note both describe a turning motor.', '林乔的回答和故障观察单都提到电机在转。'),
      record: 0
    }
  },
  {
    phrase: interviewPair('We got it moving by noon.', '到中午前，我们让桥面动起来了。'),
    gap: interviewPair('“By noon” gives an upper limit. A specific test time makes the claim easier to check.', '「中午前」只划出了大致范围。问清试运行的时刻，就容易核对了。'),
    time: 20,
    neutral: {
      question: interviewPair('When did you first see the deck lift during testing?', '试运行时，您第一次看到桥面抬起来是几点？'),
      answer: interviewPair('I straightened the pin. At 11:50, I saw the deck lift on the next test.', '我把铜销扶正了。十一点五十分再试，我看见桥面升起来了。'),
      note: interviewPair('Lin gives an action and a time. The test log can confirm when the deck lifted.', '林乔说出了一个动作和一个时刻。桥面几点抬起，可以查试运行记录。'),
      quote: interviewPair('“At 11:50, I saw the deck lift on the next test,” said Lin Qiao.', '林乔说：「十一点五十分再试，我看见桥面升起来了。」'),
      paraphrase: interviewPair('Lin Qiao said the model bridge’s deck lifted during a test at 11:50 a.m.', '林乔说，上午11点50分试运行时，模型桥的桥面升了起来。'),
      checked: interviewPair('Lin Qiao and the test log put the deck’s lift at 11:50 a.m.', '林乔的回答和试运行记录都指出，桥面在上午11点50分抬起。'),
      record: 1
    },
    leading: {
      question: interviewPair('So you replaced the motor and it worked right away?', '这么说，您换了电机，桥面马上就动了？'),
      answer: interviewPair('We kept the motor. I tried the switch again after the repair.', '电机没换。修好之后，我又按了一次开关。'),
      note: interviewPair('Lin corrects the motor claim. “After the repair” still leaves the test time open.', '林乔纠正了「换电机」的说法。「修好之后」仍然没交代具体时刻。'),
      quote: interviewPair('“I tried the switch again after the repair,” said Lin Qiao.', '林乔说：「修好之后，我又按了一次开关。」'),
      paraphrase: interviewPair('Lin Qiao said she tested the switch again after the repair.', '林乔说，修好后她又试了一次开关。')
    }
  },
  {
    phrase: interviewPair('I heard the motor had overheated.', '我听说电机之前过热了。'),
    gap: interviewPair('“I heard” signals a secondhand claim. Find out who told Lin and what they saw.', '「我听说」提示消息是转来的。可以查是谁告诉林乔的，那个人又看到了什么。'),
    time: 8,
    neutral: {
      question: interviewPair('Where did the report about the motor come from?', '电机过热的消息是从哪儿来的？'),
      answer: interviewPair('A volunteer told me. I wasn’t there when it supposedly overheated.', '一位志愿者告诉我的。电机据说过热的那会儿，我不在场。'),
      note: interviewPair('Now there’s someone to ask next. The volunteer may have seen it or heard it from someone else.', '现在有了下一位可以采访的人。志愿者可能亲眼见过，也可能是听别人说的。'),
      quote: interviewPair('“A volunteer told me,” said Lin Qiao about the unconfirmed report of overheating.', '谈到尚未证实的过热消息，林乔说：「一位志愿者告诉我的。」'),
      paraphrase: interviewPair('Lin Qiao heard about possible overheating from a volunteer. The report remains unconfirmed.', '林乔从一位志愿者那里听说电机可能过热。这条消息还没有得到证实。'),
      hearsay: true
    },
    leading: {
      question: interviewPair('So the motor definitely overheated?', '那电机肯定过热了吧？'),
      answer: interviewPair('That’s what I heard. I didn’t check it.', '我是这么听说的。我没查过。'),
      note: interviewPair('“Definitely” pushes for certainty. Lin still gives a secondhand report.', '「肯定」想把可能的事说成确定的事。林乔给出的仍然是听来的消息。'),
      quote: interviewPair('“I didn’t check it,” said Lin Qiao about the unconfirmed report of overheating.', '谈到尚未证实的过热消息，林乔说：「我没查过。」'),
      paraphrase: interviewPair('Lin Qiao said she had heard about possible overheating and had yet to check it.', '林乔说，她听说过电机可能过热，还没有核实。'),
      hearsay: true
    }
  }
];

const interviewRecords = [
  interviewPair('Chen Yi, inspection note, 10:40 a.m. Motor shaft turning. Brass pin wedged sideways by the hinge.',
    '上午10点40分，陈奕的故障观察单。电机轴在转。铰链旁的铜销斜着卡住了。'),
  interviewPair('Wu Ning, test log, 11:50 a.m. Deck lifted on the test after the pin adjustment.',
    '上午11点50分，吴宁的试运行记录。铜销调整后再次试开，桥面抬了起来。')
];

const interviewArchiveNotes = [
  {
    type: interviewPair('Firsthand observation', '亲眼所见'),
    example: interviewPair('She saw her own crutch marks mixed in with the animal tracks.', '她看到自己的拐杖印夹在动物足迹中。'),
    tip: interviewPair('For a caption, name Eileen as the observer. The landscape photo shows the river, while her account supplies the detail about the marks.', '写图注时，可以注明观察者是艾琳。照片展示了河流，拐杖印这个细节则来自她的讲述。')
  },
  {
    type: interviewPair('Tentative identification', '有待确认的判断'),
    example: interviewPair('Some tracks looked like lizard tracks to her.', '她觉得有些足迹像是蜥蜴留下的。'),
    tip: interviewPair('Keep “looked like” in a paraphrase. It shows how sure Eileen was.', '转述时保留「像是」。这个词交代了艾琳并不确定。')
  },
  {
    type: interviewPair('An open detail', '尚未弄清的细节'),
    example: interviewPair('She saw tiny tracks that she couldn’t identify.', '她看见一些细小的足迹，却辨认不出是什么动物留下的。'),
    tip: interviewPair('A follow-up could ask about their shape or size. That gives a tracker more to work with.', '可以接着问足迹的形状或大小。这些细节能帮助擅长辨认足迹的人作出判断。')
  }
];

const interviewCopy = {
  initial: interviewPair('First test', '第一次试开'),
  stall: interviewPair('Deck stalls', '桥面卡住'),
  hinge: interviewPair('Hinge pin in close-up', '铰链旁的铜销特写'),
  rise: interviewPair('Deck lifts after repair', '修好后桥面升起'),
  introPlay: interviewPair('Listen to the opening', '听开场采访'),
  branchPlay: interviewPair('Hear this exchange', '听这一问一答'),
  archivePlay: interviewPair('Play the oral history', '播放口述录音'),
  stop: interviewPair('Stop audio', '停止播放'),
  pause: interviewPair('Pause model', '暂停模型'),
  resume: interviewPair('Play model', '播放模型'),
  replay: interviewPair('Replay model', '重播模型'),
  sceneName: interviewPair('Demonstration of a model bridge with a brass hinge pin', '铰链旁带铜销的模型桥演示'),
  voice: interviewPair('Read-aloud voice', '朗读声音'),
  carry: interviewPair('Send a reply to replace the sample note at the caption desk.', '点按按钮，可以用当前回答替换图注台里的示例。'),
  sent: interviewPair('This reply is at the caption desk.', '这条回答已夹到图注台。'),
  sample: interviewPair('This is the sample reply from the opening interview.', '这是开场采访里的示例回答。'),
  rough: interviewPair('The crew fixed the bridge.', '维修人员修好了桥。'),
  firsthand: interviewPair('Firsthand account', '第一手材料'),
  hearsay: interviewPair('Secondhand report', '转述的消息'),
  firsthandHelp: interviewPair('Lin describes what she saw or did herself.', '林乔说的是自己的所见所做。'),
  hearsayHelp: interviewPair('Keep the source visible. This report still needs a check.', '交代这条消息从哪儿来。它还需要核实。'),
  recordEmpty: interviewPair('Choose a record to unfold it here.', '点按一份记录，在这里展开。'),
  awaiting: interviewPair('Attributed to the speaker. Open a repair record to check the detail.', '图注已注明说话人。打开一份维修记录，核对这条细节。'),
  match: interviewPair('Both sources support the detail in this caption.', '两份材料都支持图注里的这条细节。'),
  matchQuote: interviewPair('The record supports the detail. The quotation keeps Lin’s words and names her as the speaker.', '记录印证了这条细节。直接引用保留林乔的原话，也注明了说话人。'),
  noMatch: interviewPair('This record covers another detail. The caption still attributes the claim to Lin.', '这份记录写的是另一条细节。目前图注里的信息仍来自林乔的描述。'),
  noRecord: interviewPair('Neither record confirms this specific detail. Keep the statement attributed.', '这两份记录都不能印证这条细节。图注里要保留说话人。'),
  stillUnclear: interviewPair('These records leave overheating unconfirmed. Keep the uncertainty in the caption.', '这两份记录还不能证实电机过热。图注里要保留这份不确定。'),
  supported: interviewPair('Interview and record agree', '采访与记录相互印证'),
  attributed: interviewPair('Attributed to Lin Qiao', '来源：林乔'),
  unconfirmed: interviewPair('Unconfirmed report', '消息尚未证实'),
  captionAudioError: interviewPair('Read-aloud is unavailable. The caption is shown above.', '暂时无法朗读。可以查看上方的图注。'),
  introError: interviewPair('Recording unavailable. The transcript is ready to read.', '录音暂时无法播放，可以读采访实录。'),
  branchError: interviewPair('Recording unavailable. The exchange is ready to read above.', '录音暂时无法播放，可以读上面的一问一答。'),
  archiveError: interviewPair('Audio is unavailable. Open the original transcript below.', '录音暂时无法播放，可以打开原始文字稿。')
};

const interviewQuiz = [
  {
    q: interviewPair('Which opening gives Lin the most room to describe the first test?', '哪一个开场最能让林乔用自己的话描述第一次试开？'),
    options: [interviewOpening, interviewPair('The motor broke, didn’t it?', '是电机坏了，对吧？'),
      interviewPair('Did the bridge lift?', '桥面抬起来了吗？'), interviewPair('Was it hard to fix?', '修起来难吗？')],
    answer: 0,
    explain: interviewPair('“What did you notice?” invites Lin to describe the test in her own words.', '「您注意到了什么？」请林乔用自己的话说说试开的情形。')
  },
  {
    q: interviewPair('Lin says, “We got it moving by noon.” Which follow-up asks for a specific time?', '林乔说：「到中午前，我们让桥面动起来了。」哪句追问能问到具体时刻？'),
    options: [interviewPair('The repair took too long, right?', '维修拖得太久了，对吧？'), interviewPair('What time did the deck first lift during testing?', '试运行时，桥面第一次抬起来是几点？'),
      interviewPair('Did visitors like the bridge?', '参观的人喜欢这座桥吗？'), interviewPair('Was the test before noon?', '是在中午前试开的吗？')],
    answer: 1,
    explain: interviewPair('Asking for the time of one event gives you a detail to compare with the test log.', '问清某件事发生的具体时刻，就有了可以跟试运行记录核对的细节。')
  },
  {
    q: interviewPair('Which follow-up suggests the cause before Lin has described it?', '哪一句追问在林乔描述情况前就猜定了原因？'),
    options: [interviewPair('What moved when you tried the switch?', '您按开关后，什么动了？'), interviewPair('Where was the pin?', '铜销在哪儿？'),
      interviewPair('Was an overheated motor to blame?', '是电机过热惹的祸吧？'), interviewPair('What did you notice about the motor?', '您留意到电机有什么情况？')],
    answer: 2,
    explain: interviewPair('“An overheated motor” is a suggested explanation. Ask what Lin actually observed.', '「电机过热」是提问者预设的解释。可以请林乔说出她亲眼看到的情况。')
  },
  {
    q: interviewPair('Which line shows firsthand experience?', '哪句话说的是亲身经历？'),
    options: [interviewPair('Someone told me the motor was hot.', '有人跟我说电机很热。'), interviewPair('There’s a rumor the motor stopped.', '有人传电机停转了。'),
      interviewPair('I imagine the motor was noisy.', '我猜电机的声音很响。'), interviewPair('I saw the deck lift during the test.', '试运行时，我看见桥面升起来了。')],
    answer: 3,
    explain: interviewPair('The person reports what they saw. A rumor, someone else’s words, and a guess come from different sources.', '这句话说的是亲眼所见。传闻、别人说的话和自己的猜测，来源各不相同。')
  },
  {
    q: interviewPair('Which record can corroborate Lin’s claim that the deck lifted at 11:50 a.m.?', '哪份记录能印证林乔所说的「桥面在上午11点50分升起」？'),
    options: [interviewPair('Wu’s test log noting a successful lift at 11:50 a.m.', '吴宁的试运行记录写着，上午11点50分桥面成功抬起。'), interviewPair('Chen’s inspection note about the stuck pin at 10:40 a.m.', '陈奕的故障观察单写着，上午10点40分发现铜销卡住。'),
      interviewPair('A poster with the museum’s opening hours', '一张写着博物馆开放时间的海报。'), interviewPair('A transcript copied from this same interview', '从同一段采访整理出的文字稿。')],
    answer: 0,
    explain: interviewPair('Wu recorded the same detail independently. A copy of the interview repeats Lin’s account.', '吴宁独立记录了同一细节。采访文字稿只是把林乔的话写下来。')
  },
  {
    q: interviewPair('Lin said, “The motor turned.” Which caption quotes her precisely?', '林乔说过「电机转了」。哪句图注准确引用了她的原话？'),
    options: [interviewPair('“The motor worked perfectly,” said Lin.', '林乔说：「电机运转得毫无问题。」'), interviewPair('“The motor turned,” said Lin.', '林乔说：「电机转了。」'),
      interviewPair('“The motor started to overheat,” said Lin.', '林乔说：「电机开始过热。」'), interviewPair('Lin said the motor was moving.', '林乔说，电机在转动。')],
    answer: 1,
    explain: interviewPair('An exact quote keeps the speaker’s words and tells the reader who said them.', '直接引用要保留说话人的原话，也要交代这些话是谁说的。')
  },
  {
    q: interviewPair('Lin heard about possible overheating from a volunteer. Which paraphrase keeps her meaning?', '林乔听一位志愿者说电机可能过热。哪项转述保留了她的原意？'),
    options: [interviewPair('Lin confirmed that the motor overheated.', '林乔证实电机过热。'), interviewPair('The volunteer definitely saw the motor overheat.', '志愿者肯定亲眼见到了电机过热。'),
      interviewPair('Lin said a volunteer told her about possible overheating.', '林乔说，她从一位志愿者那里听说电机可能过热。'), interviewPair('The motor overheated before it broke.', '电机在坏掉前就过热了。')],
    answer: 2,
    explain: interviewPair('The paraphrase preserves both the source and the uncertainty.', '这段转述交代了消息的来源，也保留了「可能」这层不确定。')
  },
  {
    q: interviewPair('Lin and Chen separately report a stuck brass pin. Which caption fits that evidence?', '林乔的回答和陈奕的独立记录都提到铜销卡住。哪一句图注有这两份材料作依据？'),
    options: [interviewPair('An old motor was the only cause.', '老电机是故障的唯一原因。'), interviewPair('The repair took exactly one minute.', '维修恰好用了一分钟。'),
      interviewPair('Every part of the bridge had to be replaced.', '桥上的每个零件都得换掉。'), interviewPair('A brass pin jammed beside the model bridge’s hinge.', '模型桥铰链旁的一枚铜销卡住了。')],
    answer: 3,
    explain: interviewPair('Both accounts support a specific observation about the pin.', '两份材料都支持铜销卡住这一具体细节。')
  }
];

Lab.ready(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const L = value => Lab.L(value);
  const written = new WeakMap();
  const put = (node, value) => {
    const element = typeof node === 'string' ? $(node) : node;
    const next = L(value);
    if (written.get(element) === next) return;
    element.textContent = next;
    written.set(element, next);
  };
  const copy = interviewCopy;
  const turns = all('[data-turn]');
  const clueButtons = all('[data-clue]');
  const wordingButtons = all('[data-wording]');
  const formatButtons = all('[data-format]');
  const recordButtons = all('[data-record]');
  const archiveButtons = all('[data-archive-note]');
  const studio = $('.studio');
  const canvas = $('#bridge-model');
  const slider = $('#scene-position');
  const clock = $('#scene-time');
  const playModel = $('#scene-play');
  const playIntro = $('#intro-play');
  const playBranch = $('#branch-play');
  const playArchive = $('#archive-play');
  const carryHelp = $('#carry-help');
  const archiveStatus = $('#archive-status');
  const captionAudioStatus = $('#caption-audio-status');
  const photo = $('.archive-photo img');
  const photoAlt = interviewPair(photo.alt, photo.dataset.altZh);
  const heading = $('.opening h1');
  const pageTitle = interviewPair(readable(heading.dataset.enHtml ?? heading.innerHTML), readable(heading.dataset.zhHtml));
  const meta = $('meta[name="description"]');
  const description = interviewPair(
    'Listen to a museum repair interview, follow a clue, and turn a checked detail into a caption.',
    '听一段博物馆采访，顺着线索追问，把核实过的细节写进图注。'
  );
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const paint = makeInterviewModel(canvas);
  const modelLength = 20;
  const demo = interviewClues[0].neutral;
  const opening = [
    interviewOpening,
    interviewPair(...['en', 'zh'].map(lang => interviewClues.map(clue => clue.phrase[lang]).join(lang === 'en' ? ' ' : ''))),
    demo.question,
    demo.answer
  ];
  const labelPairs = all('[data-label-zh]').map(node => [node, interviewPair(node.getAttribute('aria-label'), node.dataset.labelZh)]);
  let clueIndex = 0;
  let wording = 'neutral';
  let selected = demo;
  let sample = true;
  let recordIndex = 0;
  let archiveIndex = 0;
  let format = 'paraphrase';
  let seconds = reduced.matches ? modelLength : 14;
  let frame = 0;
  let lastFrame = null;
  let drag = null;
  let modelRunning = false;
  let visible = false;
  let autoplay = !reduced.matches;
  let playing = null;
  let introError = false;
  let branchError = false;
  let archiveError = false;
  let captionError = false;
  let renderedLang = Lab.lang;

  function pressed(buttons, isActive) {
    buttons.forEach(button => button.setAttribute('aria-pressed', String(isActive(button))));
  }

  function timeLabel(time) {
    return '0:' + String(time).padStart(2, '0');
  }

  function showFrame() {
    const frameTime = reduced.matches ? (seconds < 10 ? 0 : seconds < 17.5 ? 15 : 20) : seconds;
    paint(frameTime);
    const time = Math.round(seconds);
    const step = seconds < 4 ? 0 : seconds < 11 ? 1 : seconds < 14.5 ? 2 : 3;
    const detail = seconds < 4 ? copy.initial : seconds < 10 ? copy.stall : seconds < 17.5 ? copy.hinge : copy.rise;
    put('#model-detail', detail);
    turns.forEach((turn, index) => turn.toggleAttribute('data-current', index === step));
    if (Number(slider.value) !== time) slider.value = time;
    const description = `${timeLabel(time)} · ${L(detail)}`;
    if (slider.getAttribute('aria-valuetext') !== description) slider.setAttribute('aria-valuetext', description);
    const readout = `${timeLabel(time)} / ${timeLabel(modelLength)}`;
    if (clock.textContent !== readout) clock.textContent = readout;
  }

  function audioControls() {
    const active = playing?.kind;
    put(playModel, modelRunning || active === 'intro' ? copy.pause : seconds >= modelLength ? copy.replay : copy.resume);
    put(playIntro, active === 'intro' ? copy.stop : copy.introPlay);
    put(playBranch, active === 'branch' ? copy.stop : copy.branchPlay);
    put(playArchive, active === 'archive' ? copy.stop : copy.archivePlay);
    studio.toggleAttribute('data-listening', active === 'intro' || active === 'branch');
    put('#intro-status', introError ? copy.introError : null);
    put(archiveStatus, archiveError ? copy.archiveError : null);
    put(captionAudioStatus, captionError ? copy.captionAudioError : null);
  }

  function schedule() {
    if (!frame && visible && (modelRunning || playing?.kind === 'intro')) {
      frame = requestAnimationFrame(animate);
    }
  }

  function animate(time) {
    frame = 0;
    if (playing?.kind === 'intro' && !playing.fallback) {
      seconds = Math.min(modelLength, playing.audio.currentTime);
    } else if (modelRunning) {
      const delta = lastFrame === null ? 0 : Math.min(50, time - lastFrame);
      seconds = Math.min(modelLength, seconds + delta / 1000);
      if (seconds === modelLength) {
        modelRunning = false;
        audioControls();
      }
    }
    lastFrame = time;
    showFrame();
    schedule();
  }

  function pauseModel() {
    modelRunning = false;
    lastFrame = null;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }

  function stopAudio() {
    if (!playing) return;
    const current = playing;
    playing = null;
    current.audio.pause();
    if (current.fallback) Lab.stopSpeech();
    if (current.kind === 'intro') pauseModel();
    audioControls();
  }

  function startAudio(kind, source, lines = []) {
    const same = playing?.kind === kind;
    stopAudio();
    if (same) return;
    Lab.stopSpeech();
    captionError = false;
    if (kind === 'intro') introError = false;
    if (kind === 'branch') branchError = false;
    if (kind === 'archive') archiveError = false;
    autoplay = false;
    pauseModel();
    const audio = new Audio(source);
    const session = { kind, audio, fallback: false };
    playing = session;
    if (kind === 'intro') {
      seconds = 0;
      showFrame();
    }
    audioControls();

    const finish = () => {
      if (playing !== session) return;
      stopAudio();
      if (kind === 'intro') {
        seconds = modelLength;
        showFrame();
        audioControls();
      }
    };
    const fallback = () => {
      if (playing !== session || session.fallback) return;
      if (kind === 'intro') introError = true;
      if (kind === 'branch') branchError = true;
      if (kind === 'archive') archiveError = true;
      if (!lines.length) {
        finish();
        return;
      }
      session.fallback = true;
      audio.pause();
      if (kind === 'intro') modelRunning = !reduced.matches;
      audioControls();
      schedule();
      const read = index => {
        if (playing !== session) return;
        if (index === lines.length) finish();
        else Lab.speak(L(lines[index]), { onend: ok => ok ? read(index + 1) : finish() });
      };
      read(0);
      renderBench();
    };
    audio.addEventListener('ended', finish, { once: true });
    audio.addEventListener('error', fallback, { once: true });
    audio.play().then(schedule, fallback);
    if (kind === 'branch') renderBench();
  }

  function renderBench() {
    const clue = interviewClues[clueIndex];
    const reply = clue[wording];
    clueButtons.forEach((button, index) => put(button, interviewClues[index].phrase));
    pressed(clueButtons, button => Number(button.dataset.clue) === clueIndex);
    pressed(wordingButtons, button => button.dataset.wording === wording);
    put('#pinned-phrase', clue.phrase);
    put('#gap-note', clue.gap);
    put('#branch-question', reply.question);
    put('#branch-answer', reply.answer);
    put('#branch-note', reply.note);
    put(carryHelp, branchError ? copy.branchError : !sample && reply === selected ? copy.sent : copy.carry);
  }

  function renderDesk() {
    const supported = recordIndex !== null && recordIndex === selected.record;
    const caption = format === 'quote' ? selected.quote
      : (supported && selected.checked) || selected.paraphrase;
    const status = selected.hearsay ? copy.stillUnclear
      : supported ? (format === 'quote' ? copy.matchQuote : copy.match)
      : recordIndex === null ? copy.awaiting
      : selected.record === undefined ? copy.noRecord : copy.noMatch;
    pressed(recordButtons, button => Number(button.dataset.record) === recordIndex);
    pressed(formatButtons, button => button.dataset.format === format);
    put('#source-type', selected.hearsay ? copy.hearsay : copy.firsthand);
    put('#source-note', selected.answer);
    put('#source-help', sample ? copy.sample : selected.hearsay ? copy.hearsayHelp : copy.firsthandHelp);
    put('#record-paper', recordIndex === null ? copy.recordEmpty : interviewRecords[recordIndex]);
    put('#draft-caption', copy.rough);
    put('#final-caption', caption);
    put('#evidence-badge', selected.hearsay ? copy.unconfirmed : supported ? copy.supported : copy.attributed);
    put('#caption-status', status);
    return caption;
  }

  function renderArchive() {
    const note = interviewArchiveNotes[archiveIndex];
    pressed(archiveButtons, button => Number(button.dataset.archiveNote) === archiveIndex);
    put('#archive-note-type', note.type);
    put('#archive-note-example', note.example);
    put('#archive-note-tip', note.tip);
  }

  function scrub(time) {
    autoplay = false;
    if (playing?.kind === 'intro') stopAudio();
    pauseModel();
    seconds = Math.max(0, Math.min(modelLength, time));
    showFrame();
    audioControls();
  }

  playModel.addEventListener('click', () => {
    autoplay = false;
    if (playing?.kind === 'intro') stopAudio();
    else if (modelRunning) pauseModel();
    else {
      if (seconds >= modelLength) seconds = 0;
      modelRunning = true;
      showFrame();
      schedule();
    }
    audioControls();
  });
  slider.addEventListener('input', () => scrub(Number(slider.value)));
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, startX: event.clientX, startTime: seconds, width: canvas.clientWidth };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const distance = event.clientX - drag.startX;
    if (!drag.active && Math.abs(distance) < 5) return;
    drag.active = true;
    scrub(drag.startTime + modelLength * distance / drag.width);
  });
  canvas.addEventListener('lostpointercapture', event => {
    if (drag?.id === event.pointerId) drag = null;
  });
  playIntro.addEventListener('click', () => {
    startAudio('intro', `yw-interview-followups/clips/${Lab.lang}-opening.mp3`, opening);
  });
  playBranch.addEventListener('click', () => {
    const reply = interviewClues[clueIndex][wording];
    startAudio('branch', `yw-interview-followups/clips/${Lab.lang}-${clueIndex}-${wording}.mp3`, [reply.question, reply.answer]);
  });
  playArchive.addEventListener('click', () => {
    startAudio('archive', 'https://www.nps.gov/nps-audiovideo/audiovideo/171133ba-75f0-44c2-bfcb-7b763d1e863a.mp3');
  });
  clueButtons.forEach((button, index) => button.addEventListener('click', () => {
    stopAudio();
    pauseModel();
    autoplay = false;
    clueIndex = index;
    seconds = interviewClues[index].time;
    branchError = false;
    showFrame();
    audioControls();
    renderBench();
  }));
  wordingButtons.forEach(button => button.addEventListener('click', () => {
    if (wording === button.dataset.wording) return;
    if (playing?.kind === 'branch') stopAudio();
    wording = button.dataset.wording;
    branchError = false;
    renderBench();
  }));
  $('#carry-note').addEventListener('click', () => {
    selected = interviewClues[clueIndex][wording];
    sample = false;
    renderBench();
    renderDesk();
  });
  recordButtons.forEach((button, index) => button.addEventListener('click', () => {
    recordIndex = recordIndex === index ? null : index;
    renderDesk();
  }));
  formatButtons.forEach(button => button.addEventListener('click', () => {
    format = button.dataset.format;
    renderDesk();
  }));
  archiveButtons.forEach((button, index) => button.addEventListener('click', () => {
    archiveIndex = index;
    renderArchive();
  }));
  $('#read-caption').addEventListener('click', () => {
    stopAudio();
    captionError = false;
    audioControls();
    if (!Lab.speak(L(renderDesk()))) {
      captionError = true;
      audioControls();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') stopAudio();
  });
  document.addEventListener('click', event => {
    if (event.target.closest('.lab-hsay, .lab-player, .lab-voice, .lab-say, .qplay, #quiz button')) stopAudio();
  }, true);

  const quiz = $('#quiz');
  Lab.quiz(quiz, interviewQuiz, { count: interviewQuiz.length });
  const quizQuestion = $('.qtext');
  const quizFeedback = $('.feedback');
  quizQuestion.tabIndex = -1;
  quizFeedback.tabIndex = -1;
  quizFeedback.setAttribute('role', 'status');
  $('.explain').id = 'interview-quiz-explanation';
  quizFeedback.setAttribute('aria-describedby', 'interview-quiz-explanation');
  quiz.addEventListener('click', event => {
    if (event.detail !== 0) return;
    if (event.target.closest('.qnext')) quizQuestion.focus();
    if (event.target.closest('.opt')) quizFeedback.focus();
  });

  // The linked, bilingual curriculum references appear just above the shared footer.
  $('.lab-footer > p')?.remove();
  const theme = $('.lab-theme');
  const darkScheme = matchMedia('(prefers-color-scheme: dark)');
  const darkState = () => {
    const themeName = document.documentElement.dataset.theme;
    theme.setAttribute('aria-pressed', String(themeName ? themeName === 'dark' : darkScheme.matches));
  };
  addEventListener('labtheme', darkState);
  darkScheme.addEventListener('change', darkState);
  Lab.onLang(() => {
    if (renderedLang !== Lab.lang) {
      stopAudio();
      captionError = false;
      renderedLang = Lab.lang;
    }
    photo.alt = L(photoAlt);
    document.title = `${L(pageTitle)} · ${L(Lab.UI.home)}`;
    meta.content = L(description);
    darkState();
    theme.title = L(Lab.UI.theme);
    theme.setAttribute('aria-label', theme.title);
    const voice = $('.lab-voice');
    voice.title = L(copy.voice);
    voice.setAttribute('aria-label', voice.title);
    all('.lab-lang button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
    });
    canvas.setAttribute('aria-label', L(copy.sceneName));
    labelPairs.forEach(([node, pair]) => node.setAttribute('aria-label', L(pair)));
    put('#opening-question', interviewOpening);
    put('#demo-question', demo.question);
    put('#demo-answer', demo.answer);
    showFrame();
    audioControls();
    renderBench();
    renderDesk();
    renderArchive();
  });

  function readable(html) {
    const node = document.createElement('template');
    node.innerHTML = html;
    node.content.querySelectorAll('rt, rp, [aria-hidden="true"]').forEach(el => el.remove());
    return node.content.textContent.replace(/\s+/g, ' ').trim();
  }
  const staticTexts = all('.interview [data-zh], .interview [data-zh-html]')
    .filter(node => !node.closest('[data-noread], [aria-hidden="true"]'))
    .map(node => interviewPair(readable(node.dataset.enHtml ?? node.dataset.en ?? node.innerHTML),
      readable(node.dataset.zhHtml ?? node.dataset.zh)));
  const groups = all('.interview [data-read-group]').map(node => {
    const groupText = lang => {
      const clone = node.cloneNode(true);
      clone.querySelectorAll('[data-zh]').forEach(child => {
        child.textContent = child.dataset[lang] ?? child.textContent;
      });
      return readable(clone.innerHTML);
    };
    return interviewPair(groupText('en'), groupText('zh'));
  });
  const dialogue = interviewClues.flatMap(clue => [
    clue.phrase, clue.gap,
    ...['neutral', 'leading'].flatMap(key => {
      const { question, answer, note, quote, paraphrase, checked } = clue[key];
      return [question, answer, note, quote, paraphrase, checked].filter(Boolean);
    })
  ]);
  const quizTexts = interviewQuiz.flatMap((item, index) => [
    item.q, ...item.options, item.explain,
    interviewPair(Lab.UI.wrong.en + item.options[item.answer].en, Lab.UI.wrong.zh + item.options[item.answer].zh),
    quizLabel(Lab.UI.q, { n: index + 1, t: interviewQuiz.length }),
    quizLabel(Lab.UI.done, { s: index, t: interviewQuiz.length })
  ]);
  function quizLabel(pair, values) {
    const fill = lang => Object.entries(values).reduce((line, [key, value]) => line.replace(`{${key}}`, value), pair[lang]);
    return interviewPair(fill('en'), fill('zh'));
  }
  quizTexts.push(quizLabel(Lab.UI.done, { s: interviewQuiz.length, t: interviewQuiz.length }),
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again);
  const authored = [
    ...staticTexts, ...groups, ...Object.values(copy), ...opening, ...dialogue, ...interviewRecords,
    ...quizTexts, ...interviewArchiveNotes.flatMap(Object.values), photoAlt, ...labelPairs.map(([, pair]) => pair),
    ...all('.interview [data-nav]').map(section => interviewPair(section.dataset.nav, section.dataset.navZh))
  ];
  const rows = lang => {
    const block = document.createElement('p');
    block.lang = lang;
    const texts = authored.flatMap(pair => {
      block.textContent = pair[lang];
      return [pair[lang], ...(Lab.readUnits(block)?.parts || [])];
    });
    return [...new Set(texts)].map(text => [text, lang]);
  };
  Lab.readAll(() => rows(Lab.lang));
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(['en', 'zh'].flatMap(rows));
  }

  new ResizeObserver(() => {
    paint.resize();
    showFrame();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    lastFrame = null;
    if (visible && autoplay) {
      autoplay = false;
      modelRunning = true;
      audioControls();
    }
    if (visible) schedule();
  }).observe(canvas);
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    autoplay = false;
    if (!playing) {
      pauseModel();
      seconds = modelLength;
      showFrame();
      audioControls();
    }
  });
});
