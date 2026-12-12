/* The school is a teaching model, drawn once. Only the active groups change. */
(() => {
  const repeat = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('');
  const use = (id,x,y,s=1) => `<use href="#${id}" transform="translate(${x} ${y}) scale(${s})"/>`;
  const trees = [[-5,275,1.36],[72,227,.68],[833,238,.94],[903,285,1.15]];
  const desk = (x,y) => use('desk',x,y);
  const room = (x,i) => `
    <g transform="translate(${x} 0)" class="room room-${i}">
      <path fill="url(#tile)" d="M0 318l48-68h244l-48 68z"/>
      <path fill="#ae6947" d="M0 318h244v12H0z"/>
      <g class="whole">
        <path fill="url(#plaster)" d="M48 139h244v111H48z"/>
        <path fill="#d59869" d="M48 236h244v14H48z"/>
        ${use('window-pane',60,155)}${use('window-pane',232,155)}
        <rect x="119" y="153" width="100" height="62" rx="2" fill="#bf784b"/>
        <rect x="123" y="157" width="92" height="54" fill="#194e47"/>
        <path stroke="#d3f1d8" stroke-width="2.2" fill="none" opacity=".88" d="M132 199l18-30 21 30zm47-24h27m-27 8h17m-17 8h23"/>
        <path stroke="white" stroke-width="3" d="M193 210h12"/>
        <path d="M0 208l48-69v111L0 318z" fill="#d6a372"/>
        <path d="M0 208l48-69h11l-48 69z" fill="#fff3d1"/>
        <path d="M0 208h11v110H0z" fill="url(#brick)"/>
        <path d="M46 250l62 1-46 67H4z" opacity=".15" fill="#663d3d"/>
        <g class="study">
          ${desk(79,243)}${desk(181,243)}${desk(52,281)}${desk(154,281)}
        </g>
        ${i===2 ? `<g class="sleep">
          ${use('mat',64,255)}${use('mat',137,255)}
          <path d="M202 276h31l13-16h-30z" fill="#b57247"/>
          <rect x="202" y="252" width="33" height="26" rx="6" fill="#a84a2e"/>
          <rect x="212" y="247" width="13" height="6" rx="3" fill="none" stroke="#81462e" stroke-width="3"/>
          <path d="M211 252v26m15-26v26" stroke="#efbc78" stroke-width="4"/>
          <ellipse cx="210" cy="289" rx="17" ry="6" fill="#73412c"/>
          <path fill="#eda746" d="M193 288h34l-5 18h-25z"/>
          <path d="M191 288q18-31 36 0" fill="none" stroke="#a96033" stroke-width="4"/>
        </g>`:''}
      </g>
      ${i<2 ? `<g class="damage-art">
        <path fill="url(#brick)" d="M48 249v-82h26v20h22v27h26v14h90v-18h27v-26h24v-46h29v112Z"/>
        <path d="M0 318v-39l28-40v-42l20-30v83z" fill="#9f5036"/>
        <path d="M38 311l31-82 74-32 75 45-47 60z" fill="#754732" opacity=".4"/>
        <path d="M33 284l55-88 89 26-41 81z" fill="url(#metal)"/>
        <path d="M33 284l103 19 41-81" fill="none" stroke="#366166" stroke-width="6"/>
        <path d="M100 282l115-102 38 34-38 42z" fill="url(#metal)"/>
        <path d="M68 233l128 53m-18 18 63-103" stroke="#784928" stroke-width="9"/>
        ${repeat(21,k=>`<g transform="translate(${14+(k*43)%208} ${271+(k*17)%38}) rotate(${k*71%78-39})">${use('stone',0,0,.7+k%3*.18)}</g>`)}
        <path d="M16 287h215" stroke="#e9a745" stroke-width="10"/>
        <path d="M16 287h215" stroke="#6c3f27" stroke-width="10" stroke-dasharray="12 14"/>
        <path d="M23 275v42m197-42v42" stroke="#6f4436" stroke-width="7"/>
      </g>`:''}
      <path fill="#f6c699" d="M0 317h244v5H0z"/>
    </g>`;
  document.getElementById('landscape').innerHTML=`<svg viewBox="0 0 900 560" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#80c8ce"/><stop offset=".72" stop-color="#ffebbb"/></linearGradient>
      <linearGradient id="earth" x2="0" y2="1"><stop stop-color="#d5b06b"/><stop offset="1" stop-color="#f7cc8e"/></linearGradient>
      <linearGradient id="plaster" x2="0" y2="1"><stop stop-color="#ffe2ac"/><stop offset="1" stop-color="#fff7cf"/></linearGradient>
      <linearGradient id="tile" x2="0" y2="1"><stop stop-color="#c38d63"/><stop offset="1" stop-color="#f4c586"/></linearGradient>
      <linearGradient id="canvas-cloth" x2=".6" y2="1"><stop stop-color="#fffcdf"/><stop offset="1" stop-color="#c2d9c7"/></linearGradient>
      <pattern id="metal" width="13" height="12" patternTransform="skewX(-34)" patternUnits="userSpaceOnUse"><rect width="13" height="12" fill="#599096"/><path d="M1 0v12" stroke="#bbd4c9" stroke-width="3"/><path d="M6 0v12" stroke="#397383" stroke-width="2"/></pattern>
      <pattern id="brick" width="34" height="22" patternUnits="userSpaceOnUse"><rect width="34" height="22" fill="#c46a48"/><path d="M0 0h34M0 11h34M17 0v11M0 11v11" stroke="#f0b280" stroke-width="2"/></pattern>
      <g id="window-pane"><rect width="46" height="62" fill="#fffcdb"/><rect x="4" y="4" width="38" height="53" fill="#3d8080"/><path fill="#99cacc" d="M4 4h38L4 55z"/><path d="M23 4v54M4 30h38" stroke="#f7e2b3" stroke-width="4"/></g>
      <g id="tree">
        <ellipse cy="1" rx="80" ry="12" fill="#765733" opacity=".23"/>
        <path d="M-13 1l8-69-54-54 58 40 18-64-5 73 65-46-66 66L13 1z" fill="#634338"/>
        <path d="M1-86q-35 13-67-5-59 6-52-24 1-14 32-18 12-29 55-20 55-31 92 1 43-4 49 24 32 25-19 30-41 15-90 12" fill="#246255"/>
        <path d="M-117-115q-1-15 31-18 11-29 54-20 50-34 93 1 33-6 48 20-26 16-63 8-44 28-85 6-51 18-78 3" fill="#51875b"/>
        <path d="M-79-135q13-22 45-16 41-33 86-6-18 13-42 9-16 14-45 9-28 10-44 4" fill="#90ac59"/>
      </g>
      <g id="desk">
        <path d="M-6 25h73L50 34h-72z" fill="#774833" opacity=".42"/>
        <path d="M2 6v20m57-20v20M-6 18v13m57-13v13" stroke="#504535" stroke-width="4"/>
        <path d="M-10 17h65v6h-65zM0 0h63v9H0z" fill="#934624"/>
        <path d="M0 0l8-10h63L63 0zm-10 17 5-6h65l-5 6z" fill="#e99d45"/>
        <path d="M63 0l8-10v9l-8 10z" fill="#633f2c"/>
      </g>
      <g id="mat">
        <path d="M0 0h60L25 54h-60z" fill="#fff2c5"/>
        <path d="M-10 16h60L25 54h-60z" fill="#c75137"/>
        <path d="M-25 42h60m-64 6h60" stroke="#ffbc61" stroke-width="4"/>
        <path d="M9 3h36l-6 9H3z" fill="#fdbb5a"/>
      </g>
      <g id="stone"><path d="M0 0h21v10H0z" fill="#a84b31"/><path d="M0 0l6-6h20l-5 6z" fill="#ef9968"/><path d="M21 0l5-6V5l-5 5z" fill="#78432d"/></g>
      <g id="grass"><path d="M0 0q-6-18-24-23 20 0 26 12 2-18 14-28L10-9q12-13 22-12L10 2z" fill="#447951"/><path d="M0 3l-18-13Q0-9 3-2l18-14L11 3z" fill="#89a449"/></g>
    </defs>
    <rect width="900" height="320" fill="url(#sky)"/>
    <circle cx="585" cy="77" r="53" fill="#ffefbc" opacity=".42"/><circle cx="585" cy="77" r="39" fill="#fff6cd"/>
    <path d="M13 46q21-18 56-11 39-43 85-3 31-7 51 14zm332 17q18-12 38-10 36-26 55 0 32-6 53 10zm353 36q66-35 112-4l81 4z" fill="#fffae6" opacity=".65"/>
    <path d="M0 167l93-61 66 34 119-63 61 29 46-5 119 46 125-57 55-20 63 23 153 22v125H0" fill="#80a9a2"/>
    <path d="M0 186l112-60 102 49 123-49 117 15 100 24 103-51 72 5 95-36 76 29v140H0" fill="#538c80"/>
    <path d="M0 177q121-61 229-2t243 16q192-40 240-37 133 11 188-12v163H0z" fill="#659962"/>
    <path d="M0 201q128-39 309 4t332-12q126-39 259 23v90H0z" fill="#a3b95c"/>
    <path d="M0 274Q390 164 900 251v309H0z" fill="url(#earth)"/>
    <path d="M0 295q173 11 166 89T18 560H0zm900 1Q729 365 782 431t89 129h29" fill="#a8b95e"/>
    <path d="M0 352q143 80 308 54T754 402Q527 381 344 428T0 415" fill="#ffe6aa" opacity=".6"/>
    <path id="flock" d="M245 46q16-7 25 6 7-14 25-13m24 16q9-6 16 2 4-9 13-10m-153 30q9-5 17 5 5-10 16-7" fill="none" stroke="#38615d" stroke-linecap="round" stroke-width="3.5"/>
    ${trees.map(t=>use('tree',...t)).join('')}
    <path d="M8 341l126-94 709 58-89 54z" fill="#7d4433" opacity=".29"/>
    <path d="M52 330l59-83h764l-58 83v12H52z" fill="#9f7153"/>
    <path d="M52 330l59-83h764l-58 83z" fill="#ffe0ad"/>
    ${[0,1,2].map(i=>room(66+244*i,i)).join('')}
    <path fill="#b85b39" d="M798 208l48-69v112l-48 67z"/>
    <path fill="#ffe1ad" d="M789 208h10l48-69h-10z"/>
    <path fill="url(#brick)" d="M789 208h10v110h-10z"/>
    <g id="roof">
      <path d="M39 213l54-109h754l27 36-61 92H39z" fill="#143934" opacity=".22"/>
      <path d="M35 208l51-105h759l31 34-64 81H35z" fill="#254c51"/>
      <path d="M35 208L86 99h764l-38 109z" fill="url(#metal)"/>
      <path d="M812 208l38-109 26 38z" fill="#48807d"/>
      <path d="M35 207h777M85 101h766" stroke="#e6f2da" stroke-width="6"/>
    </g>
    <g opacity=".58" fill="#b07648">
      ${repeat(38,k=>`<ellipse cx="${(k*173)%897}" cy="${375+(k*31)%180}" rx="${k%6+2}" ry="2"/>`)}
    </g>
    ${[[12,322,1],[56,385,1.1],[90,391,.7],[847,350,1.3],[876,339,.8],[806,456,.85],[829,461,1.2],[861,499,1.4],[891,506,2.2],[39,521,1.8],[72,498,1],[120,546,1],[434,519,.85],[469,525,.55]].map(t=>use('grass',...t)).join('')}
    <g class="tent-site">
      <path d="M106 519l72-75h231l-83 75z" stroke="#885026" fill="#ffedbe" fill-opacity=".44" stroke-width="4" stroke-dasharray="12 8"/>
      <path d="M239 460v42m-21-21h42" stroke="#885026" stroke-width="8" stroke-linecap="round"/>
    </g>
    <g class="tent-art">
      <path fill="#a86736" opacity=".4" d="M87 522l56-53 262 16-84 46z"/>
      <path fill="#428e98" d="M118 513v-56l83-70 88 74v55z"/>
      <path fill="#fff8d6" d="M124 510v-48l77-71 82 69v52z"/>
      <path fill="#234a4a" d="M168 513l34-87 39 87z"/>
      <path fill="#f7c664" d="M202 426l-11 57-23 30zm0 0 17 57 22 30z"/>
      <path fill="#90bdb1" d="M283 512v-58l108-7v45z"/>
      <path fill="url(#canvas-cloth)" d="M199 383l113-4 88 65-114 18z"/>
      <path stroke="#267682" fill="none" stroke-width="8" d="M109 466l91-80 87 76 112-17"/>
      <path d="M307 467l29-5v21l-29 5zm41-7 30-5v21l-30 5z" fill="#366e72"/>
      <path stroke="#266d76" stroke-width="3" d="M114 463l-31 61m202-63 26 65m80-79 30 47"/>
    </g>
    <g class="kit-site">
      <path d="M548 519l45-75h168l-47 75z" stroke="#885026" fill="#ffedbe" fill-opacity=".44" stroke-width="4" stroke-dasharray="12 8"/>
      <path d="M656 460v42m-21-21h42" stroke="#885026" stroke-width="8" stroke-linecap="round"/>
    </g>
    <g class="kit-art">
      <ellipse cx="651" cy="508" rx="132" ry="20" fill="#a86736" opacity=".36"/>
      <path d="M608 459l-18-71 137-4 14 71z" fill="#267689"/>
      <path d="M616 455l-16-60 120-4 11 60z" fill="#17495b"/>
      <path d="M562 466l41-29h136l-37 29z" fill="#203f4b"/>
      <path d="M579 466l-6-45 46-7 9 52z" fill="#ea6c38"/>
      <path d="M607 463l5-57 53 3-4 55z" fill="#fdf4cc"/>
      <path d="M621 406l-4 58" stroke="#69a3b1" stroke-width="6"/>
      ${[0,1,2,3].map((k)=>`<path transform="translate(${665+k*10} 454) rotate(${k*9})" d="M0 0v-42" stroke="${['#ffb34b','#fa8250','#60bda5','#fff5cd'][k]}" stroke-width="7"/>`).join('')}
      <path d="M562 462h142v54H562z" fill="#29889b"/>
      <path d="M704 462l36-27v54l-36 27z" fill="#175770"/>
      <path d="M562 466h142l36-27" stroke="#bce5d9" fill="none" stroke-width="6"/>
      <path d="M581 465v17m102-17v17" stroke="#ffcb70" stroke-width="11"/>
      <rect x="615" y="479" width="34" height="12" rx="4" stroke="#efefd7" stroke-width="5" fill="none"/>
    </g>
  </svg>`;

  document.getElementById('sketch').innerHTML=`<svg viewBox="0 0 500 210">
    <rect width="500" height="210" rx="15" fill="#eaf2e7"/>
    <path d="M0 96q100-43 240-6t260-30v120H0" fill="#a4b264"/>
    <path d="M0 130q130-35 500 5v75H0" fill="#e9c88f"/>
    <path d="M303 50h168v90H302z" fill="url(#brick)"/>
    <path d="M365 72h40v68h-40zm66 0h26v44h-26z" fill="#634538"/>
    <path d="M157 37h311l25 21H315l-41 82-56-19z" fill="url(#metal)" stroke="#47616b" stroke-width="4"/>
    <path d="M22 168l157-60 61 33 101 27z" fill="#965239"/>
    ${repeat(62,k=>`<g transform="translate(${25+(k*37)%290} ${176-(1-Math.abs(145-(k*37)%290)/145)*(k*7%72)+k%9}) rotate(${(k*29)%106-56})">${use('stone',0,0,.9)}</g>`)}
  </svg>`;
})();
