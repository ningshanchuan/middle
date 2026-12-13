(() => {
const pair=(en,zh)=>({en,zh});
const item=(q,options,explain)=>({q:pair(...q),options:options.map(o=>pair(...o)),answer:0,explain:pair(...explain)});
const quiz=[
 item(['What connects “swallows” with the next line?','“燕”和下一行有什么联系？'],[
   ['We learn where the swallows murmur.','下一行写燕子在哪里呢喃。'],
   ['The next line introduces a new speaker.','下一行换了说话的人。'],
   ['The next line names a kind of flower.','下一行写花的品种。']
 ],['The birds appear first. Their place and sound complete the image across the break.','先写燕子，再写地点和声音。两行合起来才有完整的画面。']),
 item(['A reader wants the swallows and their sound close together. Where could a longer pause help?','想把燕子和燕声连在一起读，哪里适合多停一下？'],[
   ['After “bloom”','“花开”后'],['After “swallows”','“燕”后'],['Between the syllables of “murmur”','“呢”和“喃”之间']
 ],['The comma after “bloom” marks a shift from flowers to birds. The next phrase can flow across the line.','“花开”后有逗号，画面从花转到燕。后面的词就能跨行连读。']),
 item(['Which rule helps when a sentence continues across a line?','一句话跨过行尾，怎样安排停连？'],[
   ['Follow the meaning and try different timings.','看词语之间的意思，试读不同的节奏。'],
   ['Take a full breath at every line ending.','每到行尾就换一口长气。'],
   ['Ignore every printed break.','把所有分行都略过。']
 ],['When words on either side of a line break belong together, try reading them without stopping. Then try a pause there and listen to the difference.','行尾前后的词如果意思相连，可以先连着读，再试着在行尾停一下，听听两种读法的区别。']),
 item(['Mu Dan begins lines 1 and 3 with “I see.” What can stressing both openings do?','穆旦在第 1、3 行都用“我看”开头。重读这两处，有什么作用？'],[
   ['Make the speaker’s repeated act of looking stand out','突出说话者一次次看向景物'],
   ['Make the two lines rhyme at the end','让两行的末尾押韵'],
   ['Introduce a second speaker','引出另一位说话者']
 ],['The repeated words create a recurring beat as attention shifts from wind to grass.','目光从春风移到青草。反复的词语让人听到熟悉的节拍。']),
 item(['Which pair of stresses best brings out what the wind and grass do?','哪两处重音最能突出风和草的动作？'],[
   ['“Stroke” and “bow again”','“揉过”和“又低首”'],['“I see” and “I see”','两个“我看”'],['“Spring wind” and “grass”','“春风”和“青草”']
 ],['The verbs help us feel the touch of wind and see the blades moving.','动词让人感到风的轻抚，也看见草弯下了腰。']),
 item(['Which listener gives the reader a detail to try again?','哪条听评能让朗读者知道下一遍可以试着改哪里？'],[
   ['“The gap after ‘swallows’ felt long. Try shortening it to bring the sound closer.”','“你在‘燕’后停得久。试试短一点，让燕声跟上来。”'],
   ['“I prefer the other voice.”','“我更喜欢另一个人的声音。”'],['“The poet must have felt lonely.”','“诗人当时一定很孤单。”']
 ],['A helpful note names something heard, describes an effect and offers a small change.','有用的听评能指出听到的细节，说明感受，再建议一处改动。']),
 item(['How can you test the effect of pause length alone?','怎样单独比较停顿时长的影响？'],[
   ['Keep the same voice, words and stresses. Shorten the same gap.','保持声音、字词、重音不变。只缩短同一处停顿。'],
   ['Change voices and shorten the gap.','换一个声音，同时缩短停顿。'],
   ['Cut a word and move the line break.','删掉一个词，再调整分行。']
 ],['Keeping the other choices fixed makes it easier to hear what one change does.','只改一处，才容易听清这一处的作用。原诗的字词和分行都保留。']),
 item(['The curve peaks high as “murmur” lights up. What does that tell you?','“呢喃”亮起时，曲线上出现高峰。能看出什么？'],[
   ['The score marks the word “murmur” for stress.','这份朗诵谱把重音放在这里。'],
   ['Every listener will picture the same bird.','每位听者都会想到同一只燕子。'],
   ['The poet always read it this way.','诗人每次都这样朗读。']
 ],['The curve shows where the reader stresses a word. Ask the listener what they pictured.','曲线标出重读的词。听者想到什么画面，可以问问他们。'])
];
Lab.ready(()=>{
  const host=document.getElementById('quiz');
  Lab.quiz(host,quiz,{count:quiz.length});
  const question=host.querySelector('.qtext');
  question.tabIndex=-1;
  host.querySelector('.feedback').setAttribute('role','status');
  host.querySelector('.explain').id='reason';
  host.querySelector('.qnext').setAttribute('aria-describedby','reason');
  host.addEventListener('click',e=>{
    if(e.target.closest('.qnext'))question.focus();
    else if(e.target.closest('.opt')&&e.detail===0)host.querySelector('.qnext').focus();
  });
});
if(window.Lab&&Lab.collectAll&&Lab.registerPool){
  Lab.registerPool(()=>{
    const ui=Lab.UI;
    const labels=[ui.right,ui.nextQ,ui.again].map(s=>Lab.L(s).replace(/[✅▶↺]/gu,'').trim());
    for(const q of quiz){
      labels.push(...[q.q,...q.options,q.explain].map(s=>Lab.L(s)));
      labels.push((Lab.L(ui.wrong)+Lab.L(q.options[q.answer])).replace('❌','').trim());
    }
    return labels.map(s=>[s,Lab.lang]);
  });
}
})();
