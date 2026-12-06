(() => {
  'use strict';

  const b = (en, zh) => ({en, zh});
  const bank = [
    {
      q:b('You play C4 on sine and square waves. Why do they sound different?', '分别用正弦波和方波弹 C4。为什么听起来不同？'),
      options:[b('They contain different mixes of frequencies.', '它们的频率成分不同。'), b('A square wave always plays a higher note.', '方波的音高总是更高。'), b('The waves travel at different speeds through the room.', '两种声波在房间里的传播速度不同。')],
      answer:0, explain:b('The notes repeat at the same rate. The square wave adds higher frequencies, changing the timbre.', '两个波形的重复快慢相同。方波还有较高的频率成分，因此音色不同。')
    },
    {
      q:b('Which display helps you see which frequencies are in a sound?', '哪幅图能帮你看出声音含有哪些频率？'),
      options:[b('The four-bar timeline', '四小节时间轴'), b('The spectrum', '频谱'), b('The envelope', '包络')],
      answer:1, explain:b('A spectrum places low frequencies on the left and high frequencies on the right.', '频谱从左到右，依次显示从低到高的频率。')
    },
    {
      q:b('A note should grow slowly, like a breath. Which setting should you lengthen?', '想让音符像吹奏一样慢慢变响，应该调长哪一项？'),
      options:[b('Release', '释音'), b('Decay', '衰减'), b('Attack', '起音')],
      answer:2, explain:b('Attack is the time from the start of a note to its loudest point.', '起音是从声音开始到达到最响所用的时间。')
    },
    {
      q:b('You want a note to linger after you lift your finger. What should you change?', '松开琴键后，想让余音拖得更久，应该怎么调？'),
      options:[b('Lengthen release.', '延长释音。'), b('Lengthen attack.', '延长起音。'), b('Lower sustain to zero.', '把延音电平降到零。')],
      answer:0, explain:b('Release controls how long the note fades after you let go.', '释音决定松键后声音要多久才消失。')
    },
    {
      q:b('A saw wave sounds bright. What happens when you lower the filter cutoff?', '锯齿波听起来很亮。调低滤波器的截止频率，会发生什么？'),
      options:[b('The note always drops an octave.', '音高一定降低一个八度。'), b('More high-frequency sound is weakened.', '更多高频成分被削弱。'), b('The note repeats like a canyon call.', '像在山谷里喊话一样，能听见重复声。')],
      answer:1, explain:b('A low-pass filter reduces high frequencies. The sound grows mellower.', '低通滤波器会削弱高频，让声音变柔和。')
    },
    {
      q:b('Which effect makes one short beep sound like separate repeats?', '哪个效果会让一声短音变成几次清楚的重复声？'),
      options:[b('A slow attack', '较长的起音'), b('Reverb', '混响'), b('Echo', '回声')],
      answer:2, explain:b('Echo sends back distinct copies. Reverb blends many short reflections into a tail.', '回声可以听出一次次重复。混响是许多短反射声混成的余音。')
    },
    {
      q:b('How does the guzheng-like preset imitate a plucked string?', '古筝风格的音色怎样模仿拨弦？'),
      options:[b('A short burst repeats and softens each time.', '一小段声音循环播放，每次都变得更柔和。'), b('A steady sine wave stays at full volume.', '正弦波一直保持最大响度。'), b('The note leaps upward in pitch.', '音高突然跳高。')],
      answer:0, explain:b('Repeating the burst models the vibration. Its high frequencies fade faster, like a plucked string.', '反复播放这段声音来模拟振动。就像拨弦一样，高频成分衰减得更快。')
    },
    {
      q:b('You keep holding a key after the note rises and settles. What controls its level?', '声音先增强，再回落。继续按住琴键时，哪项设置决定声音有多响？'),
      options:[b('Cutoff time', '截止时间'), b('Sustain level', '延音电平'), b('Echo spacing', '回声间隔')],
      answer:1, explain:b('Sustain sets the level while the key stays down after the initial rise and fall.', '声音先增强，再回落。此后只要按住琴键，延音电平就决定保持的响度。')
    }
  ];

  const host = document.getElementById('quiz');
  const success = b('Good catch!', '答对啦！');
  const correction = b('Here’s the answer. ', '正确答案是：');
  Lab.quiz(host, bank, {count:bank.length});
  const question = host.querySelector('.qtext');
  const feedback = host.querySelector('.feedback');
  const explanation = host.querySelector('.explain');
  const next = host.querySelector('.qnext');
  question.tabIndex = -1;
  feedback.setAttribute('role', 'status');
  next.setAttribute('aria-describedby', 'quizExplanation');
  explanation.id = 'quizExplanation';

  let correct = false;
  function explainPick() {
    const right = host.querySelector('.opt.right');
    if (!right) return;
    feedback.textContent = correct ? Lab.L(success) : Lab.L(correction) + right.textContent;
    feedback.style.color = correct ? 'var(--synth-accent)' : 'var(--synth-correction)';
  }
  host.addEventListener('click', event => {
    const option = event.target.closest('.opt');
    if (option) {
      correct = option.classList.contains('right');
      explainPick();
      if (event.detail === 0) next.focus();
    }
    if (event.target === next && event.detail === 0) question.focus();
  });
  Lab.onLang(explainPick);

  const both = ({en,zh}) => [[en,'en'], [zh,'zh']];
  Lab.registerPool(bank.flatMap(({q, options, explain, answer}) =>
    [q, ...options, explain, b(correction.en + options[answer].en, correction.zh + options[answer].zh)].flatMap(both)));
  Lab.readAll(() => [success, Lab.UI.nextQ, Lab.UI.again,
    ...Array.from({length:bank.length}, (_, i) => b(`Question ${i+1} of ${bank.length}`, `第 ${i+1} 题 / 共 ${bank.length} 题`)),
    ...Array.from({length:bank.length+1}, (_, i) => b(`Finished! You got ${i} of ${bank.length} right.`, `完成！你答对了 ${i} / ${bank.length} 题。`))
  ].flatMap(both));
})();
