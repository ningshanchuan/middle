'use strict';

// Original vector illustrations. The scenery stays in place while the player changes scenes.
const landscape = (sky, hill, ground) => `
  <path fill="url(#${sky})" d="M0 0h900v350H0z"/>
  <path fill="${hill}" opacity=".44" d="m0 178 61-44 31 18 74-57 72 67 48-38 103 77 80-24 92-91 53 27 86 46 40-36 160 67v160H0z"/>
  <path fill="${ground}" opacity=".75" d="M0 235c155-47 212-32 321 4 113 32 203-62 327-43 105 17 160 42 252 20v134H0z"/>`;
const stars = '<g fill="#ffe9b6"><circle cx="273" cy="41" r="1.5"/><circle cx="375" cy="78" r="1.8"/><circle cx="486" cy="31" r="1.3"/><circle cx="840" cy="52" r="1.7"/><circle cx="740" cy="109" r="1.5"/><circle cx="176" cy="85" r="1.4"/></g>';
const branch = '<path d="M15 240Q85 120 82 22m-5 65 44-42M69 123 21 73m52 35 47-24M48 162 5 137" fill="none" stroke="#312923" stroke-width="6" stroke-linecap="round"/>';
const loom = `
  <g transform="translate(476 66)">
    <path d="M0 203 56 92l177 6 48 101m-244 13L54 24h192l12 195M18 137h251M56 68h191" fill="none" stroke="#422f28" stroke-width="12" stroke-linecap="round"/>
    <path d="M61 74h175l16 79H41z" fill="#e9ca90" opacity=".56"/>
    <path d="m65 75-16 76m32-76-13 76m29-76-10 76m26-76-7 76m23-76-4 76m20-76-1 76m18-76 1 76m15-76 4 76m12-76 7 76m10-76 10 76m6-76 13 76" stroke="#ffe8ba" opacity=".7" stroke-width="1.8"/>
    <path d="M43 151h211v25H43z" fill="#9b4c3e"/>
    <path d="M43 158h211m-211 9h211" stroke="#f4ae6e" stroke-width="1.8" opacity=".65"/>
    <path class="thread-light" d="M62 78h173l2 10H59z" fill="url(#silk-light)" opacity=".72"/>
    <g class="shuttle"><path d="m135 142 20-5 20 5-20 5z" fill="#634235"/></g>
  </g>`;
const porch = `
  <rect width="900" height="350" fill="url(#room)"/>
  <path d="M0 279 900 267v83H0z" fill="#8b6248"/>
  <g fill="none" stroke="#845239" stroke-width="2" opacity=".5"><path d="m0 302 900-5M0 326l900 4M272 273l-54 77m149-78-20 78m106-79 14 79m76-80 49 80m34-82 90 82"/></g>
  <rect x="533" y="19" width="238" height="179" rx="4" fill="#ffe5a4" stroke="#754b36" stroke-width="10"/>
  <path d="m538 165 60-56 43 28 73-72 51 24v105H538z" fill="#b0aa77"/>
  <path d="m538 180 74-9 71-21 82 7v37H538z" fill="#6f7863"/>
  <path d="M650 25v168M539 109h228" stroke="#805338" stroke-width="4"/>
  <path d="m565 194 205 0 78 111-313-5z" fill="#ffe6aa" opacity=".32"/>
  <path d="M27 15v268m107-267v270M0 26h900" stroke="#57382d" stroke-width="20" opacity=".88"/>`;
const figure = `
  <path d="M10 103 28 62l32-1 27 42 6 57H0z" fill="currentColor"/>
  <path d="M29 57q-18 35-22 66l17 5 19-48m12-16 27 46 15-9-26-39" fill="currentColor"/>
  <path d="M29 61q16 23 33 1M21 127h60" stroke="#d6a579" stroke-width="3" fill="none" opacity=".8"/>
  <path d="M29 31q0-24 22-23 21 2 22 22l-10 8-5 16-20 3-9-15z" fill="#332925"/>
  <path d="M39 29q20 3 29-2l-3 16-10 11-13-4z" fill="#e4b98c"/>
  <circle cx="36" cy="13" r="9" fill="#332925"/>`;
const horse = `
  <path d="M11 53Q-2 46 4 24q6 14 17 17 28-13 56 1l19-34 18-5 18 21-5 10-20-7-10 37-7 9 11 24-8 4-20-25-38-1-5 24h-8l-2-31z" fill="currentColor"/>
  <path d="m44 71-9 28h8l14-26m17-2 2 28h8l1-25" fill="currentColor"/>
  <path d="m96 9 1-9 9 8m7-2 5-4 1 10" fill="currentColor"/>
  <path d="m26 49 45-3-5 16H31z" fill="#bb7353"/><circle cx="119" cy="19" r="1.6" fill="#ffe4ad"/>`;
const rabbit = '<path d="M0 35q1-8 9-7 7-22 30-17l15 2 4-14q5-15 9-12 2 10-4 21 8-18 13-15 2 9-7 21 18 7 10 17-5 5-16 3l-5 8h-10l5-10-15 4-15 8H9l10-8Q9 44 0 35z" fill="currentColor"/><circle cx="73" cy="22" r="1.4" fill="#f3d6a0"/>';
const river = `
  <path fill="url(#water)" d="M628 164c37 19 41 42-32 55-103 19-302 8-335 48-22 25 38 48 105 83h534V169c-60-1-151 8-209-5z"/>
  <g fill="none" stroke="#ebba76" stroke-linecap="round" class="water-lines">
    <path opacity=".65" stroke-width="3" d="M733 192q-18 8-60 11m143 15q-94 4-131 15m80 25q-176 1-263 22m383 7q-123-1-203 15m-31 15q-103 6-147 22"/>
    <path opacity=".45" stroke-width="2" d="M622 240q-57 11-137 12m80 43-63 9m301 19-76 8m-318-29q31 12 60 13"/>
  </g>`;

const sceneArt = [
  `${porch}${loom}
    <use href="#person" x="425" y="118" style="color:#9e5547"/>
    <path d="M483 191q9 19 28 13l21-11" fill="none" stroke="#9e5547" stroke-width="10" stroke-linecap="round"/>
    <path d="m531 193 8-4" fill="none" stroke="#e4b98c" stroke-width="6" stroke-linecap="round"/>
    <path d="M400 258h91v15h-91z" fill="#583d30"/>
    <g class="breath" fill="none" stroke="#ffe9bd" stroke-width="2" stroke-linecap="round"><path d="M491 150q16-9 22 0m-22 8q21-1 24 7"/></g>`,
  `${porch}<use href="#person" x="541" y="114" style="color:#9e5547"/>
    <g transform="translate(619 173) rotate(-13)">
      <rect width="126" height="75" rx="6" fill="#f5d799" stroke="#6b4734" stroke-width="5"/>
      <path d="M16 12v50m18-48v42m18-43v48m18-47v39m18-44v50m18-52v32" stroke="#8d6045" stroke-width="3" stroke-dasharray="6 3"/>
      <circle cx="106" cy="56" r="9" fill="#a44f3a"/>
    </g>`,
  `${landscape('dawn','#9d765b','#846d51')}
    <path d="M0 290q440-67 900 0v60H0z" fill="#7f533d"/>
    <path d="M302 202h510L838 95h-501z" fill="#813e36"/>
    <path d="M302 202h510l-15 18H294z" fill="#f1bc7c"/>
    <path d="M302 202h510M337 96l-36 106m118-106-44 106m125-106-34 106m114-106-25 106m105-106-24 106m105-106-15 106m97-106-12 106" stroke="#e0a065" stroke-width="5" opacity=".83"/>
    <path d="M326 214v86m449-84v84" stroke="#4d3028" stroke-width="10"/>
    <g transform="translate(421 180)"><g class="purchase" data-prop="0" transform="translate(-128 11) scale(.88)" style="color:#2c2627"><use href="#horse"/></g>
      <g class="purchase" data-prop="1" transform="translate(3 24)"><path d="M-6 43h91v21H-6z" fill="#e1a978"/><path d="M0 43Q10 4 24 17q21 28 42-2 15-9 17 28z" fill="#673c2c"/><path d="M31 47q6 32 18 26 8-2 6-26" fill="none" stroke="#6f4533" stroke-width="4"/></g>
      <g class="purchase" data-prop="2" transform="translate(116 25)" fill="none" stroke="#473626" stroke-width="6"><path d="M18 9q60 19 27 53-33 18-40-13 1-20 13-40zM4 47l49-12m-15 21 36 11"/><circle cx="8" cy="49" r="6" stroke="#edce8b"/></g>
      <g class="purchase" data-prop="3" transform="translate(214 8)"><path d="m6 74 26-52" stroke="#56382d" stroke-width="8" stroke-linecap="round"/><path d="M29 27Q50-6 59 10t-10 30q-20 17-10 35" stroke="#52382a" stroke-width="3" fill="none"/></g>
    </g>`,
  `${landscape('dawn','#7f7068','#674f43')}
    <circle cx="677" cy="98" r="45" fill="#ffd28d"/>${river}
    <g opacity=".52" fill="none" stroke="#fff1c6"><path d="M642 151h71m-63 8h58m-51 8h40"/></g>
    <g transform="translate(400 194) scale(.76)" style="color:#322726"><use href="#horse"/><path d="M31 34q15-22 35-11l18 7-8 9-49 3z" fill="#a45d46"/></g>
    <use href="#person" transform="translate(358 178) scale(.71)" style="color:#744738"/>
    <g transform="translate(814 78)">${branch}</g>`,
  `${landscape('night','#798789','#283a44')}${stars}
    <circle cx="668" cy="77" r="26" fill="#f4d8a0"/><path d="M0 294q407-78 900-35v91H0z" fill="#202d36"/>
    <g transform="translate(562 156) scale(1.16)" style="color:#172229"><use href="#horse"/><path d="M39 43q-8-39 15-38 16 1 13 32l12 14z" fill="#252d34"/><circle cx="55" cy="0" r="12" fill="#20272c"/></g>
    <g transform="translate(705 171) scale(.72)" style="color:#253039"><use href="#horse"/></g>
    <g class="breath" fill="none" stroke="#d0b992" stroke-width="2" opacity=".7"><path d="M725 179q34-18 51 1m-42 8q22-4 32 6"/></g>`,
  `${landscape('night','#667984','#2f4249')}${stars}
    <circle cx="690" cy="73" r="27" fill="#e9e0bc"/>
    <path d="M0 302 200 274l111 13 90-42 118 16 113-21 268 15v95H0z" fill="#1e3038"/>
    <path d="m501 252 123-102 122 102z" fill="#74858a"/><path d="m624 150 122 102H620z" fill="#4e6169"/>
    <g transform="translate(644 160) scale(.68)" style="color:#435964"><use href="#person"/><path d="m13 99 17-28h36l17 28-14 26H26z" fill="#788891"/><path d="M26 93h48m-48 8h50m-48 8h45" stroke="#adbbb4" opacity=".6"/></g>
    <path d="M528 223q11 5 17 22m-25-13q7 3 12 13" stroke="#e1b479" stroke-width="2" fill="none"/>
    <path d="M800 210h2v41h-2zM790 220h23v18h-23z" fill="#d49d60"/>`,
  `${porch}<rect x="373" y="42" width="405" height="212" fill="#8f4e42"/>
    <path d="M390 56h372v180H390z" fill="#e4ad72" stroke="#623c34" stroke-width="4"/>
    <path d="M514 56v179m124-179v179" stroke="#8d5539" stroke-width="4"/>
    <circle cx="577" cy="128" r="40" fill="none" stroke="#b4794b" stroke-width="3"/>
    <use href="#person" x="533" y="119" style="color:#643b47"/>
    <use href="#person" transform="translate(702 169) scale(.68)" style="color:#a05742"/>`,
  `${porch}<path d="M474 255h252l28 23H449z" fill="#573c32"/>
    <ellipse cx="683" cy="145" rx="58" ry="65" fill="#6b4335"/>
    <ellipse cx="683" cy="145" rx="51" ry="58" fill="url(#mirror)"/>
    <path d="M680 203v57m-37 0h80" stroke="#694637" stroke-width="8"/>
    <use href="#person" x="522" y="114" style="color:#9f5141"/>
    <path d="M565 152q-13-41 12-33 12 4 10 17l-11 3z" fill="#332925"/>
    <circle cx="582" cy="141" r="3" fill="#edbb68"/>
    <g class="breath" opacity=".75" stroke="#fff0c3" stroke-width="2"><path d="m667 152 24-43m-9 47 16-28"/></g>`,
  `${landscape('dawn','#9a8063','#757b57')}
    <circle cx="685" cy="102" r="45" fill="#f6cb83"/>
    <g transform="translate(498 227) scale(.93)" style="color:#443329"><g class="rabbit-hop"><use href="#rabbit"/></g></g>
    <g transform="translate(613 208) scale(.80)" style="color:#6b4836"><g class="rabbit-hop second"><use href="#rabbit"/></g></g>
    <path d="m753 242-8-17m12 16 10-24m-360 48-8-12m12 11 10-19m416 42 8-19" stroke="#dcc18b" stroke-width="3" fill="none"/>`
];

const illustrations = { 3: 'mulan-river-illustration', 4: 'mulan-mountain-illustration', 7: 'mulan-home-illustration' };
document.querySelector('#art').innerHTML = `<svg viewBox="0 0 900 350" preserveAspectRatio="xMidYMid slice" focusable="false">
  <defs>
    <linearGradient id="room" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#704831"/><stop offset=".65" stop-color="#b88559"/><stop offset="1" stop-color="#d0a06a"/></linearGradient>
    <linearGradient id="dawn" x2="0" y2="1"><stop stop-color="#a27660"/><stop offset=".56" stop-color="#f0bb80"/><stop offset="1" stop-color="#efd9a1"/></linearGradient>
    <linearGradient id="night" x2="0" y2="1"><stop stop-color="#172934"/><stop offset=".68" stop-color="#49606a"/><stop offset="1" stop-color="#7c7c70"/></linearGradient>
    <linearGradient id="water" x2="0" y2="1"><stop stop-color="#bd8e64"/><stop offset="1" stop-color="#4b6670"/></linearGradient>
    <linearGradient id="mirror" x2="1" y2="1"><stop stop-color="#ecc28c"/><stop offset="1" stop-color="#aa835c"/></linearGradient>
    <linearGradient id="silk-light"><stop stop-color="#fff0b4" stop-opacity="0"/><stop offset=".48" stop-color="#fff0b4"/><stop offset="1" stop-color="#fff0b4" stop-opacity="0"/></linearGradient>
    <pattern id="grain" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M1 2h1m4 4h2" stroke="#fff3c6" stroke-width=".75" opacity=".23"/><path d="M2 6h2m2-5h1" stroke="#301e15" stroke-width=".8" opacity=".17"/></pattern>
    <g id="person">${figure}</g><g id="horse">${horse}</g><g id="rabbit">${rabbit}</g>
  </defs>
  ${sceneArt.map((art, i) => `<g class="scene-picture${i === 0 ? ' active' : ''}">${illustrations[i] ? `<g id="${illustrations[i]}">${art}</g>` : art}</g>`).join('')}
  <rect width="900" height="350" fill="url(#grain)"/>
</svg>`;

const portraitStage = matchMedia('(max-width: 715px)');
const stagePicture = document.querySelector('#art svg');
function frameScene(event) {
  stagePicture.setAttribute('viewBox', event.matches ? '120 0 780 350' : '0 0 900 350');
}
frameScene(portraitStage);
portraitStage.addEventListener('change', frameScene);
