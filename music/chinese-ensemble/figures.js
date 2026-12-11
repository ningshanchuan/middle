(() => {
  'use strict';
  const defs = '<defs>' +
    '<linearGradient id="ce-wood" x2=".8" y2="1"><stop stop-color="#ffcf8a"/><stop offset=".52" stop-color="#c48252"/><stop offset="1" stop-color="#864730"/></linearGradient>' +
    '<linearGradient id="ce-darkwood" x2="1" y2=".7"><stop stop-color="#805039"/><stop offset=".56" stop-color="#3a2425"/><stop offset="1" stop-color="#6e382c"/></linearGradient>' +
    '<linearGradient id="ce-brass" x2=".9" y2="1"><stop stop-color="#fff0ae"/><stop offset=".32" stop-color="#daba67"/><stop offset=".68" stop-color="#7c512c"/><stop offset="1" stop-color="#dca35b"/></linearGradient>' +
    '<linearGradient id="ce-bamboo" x2="0" y2="1"><stop stop-color="#f7d892"/><stop offset=".43" stop-color="#b79553"/><stop offset="1" stop-color="#64523d"/></linearGradient>' +
    '<radialGradient id="ce-skin"><stop stop-color="#f3d4a3"/><stop offset=".8" stop-color="#cfaa72"/><stop offset="1" stop-color="#a4794d"/></radialGradient>' +
    '<pattern id="ce-mesh" width="9" height="8" patternUnits="userSpaceOnUse"><path d="M0 4L4.5 0 9 4 4.5 8Z" fill="none" stroke="#432925" stroke-width="1"/></pattern>' +
    '</defs>';
  const shadow = '<ellipse cx="400" cy="282" rx="277" ry="15" fill="#170e17" opacity=".36"/>';
  const guzhengStrings = Array.from({length: 5}, (_, i) => {
    const y = 107 + i * 23;
    const x = 367 + i * 22;
    return '<path fill="#492d29" stroke="#895838" stroke-width="2" d="M' + (x - 16) + ' ' + (y + 15) +
      'l12 -22h8l12 22h-9l-7 -13 -7 13Z"/>' +
      '<path class="ce-string" data-string="' + i + '" d="M113 ' + (y + 4) + 'Q' + x + ' ' + (y - 5) +
      ' 687 ' + y + '" fill="none" stroke="#ffe4a8" stroke-width="' + (2.6 - i * .26) + '"/>';
  }).join('');
  const guzheng = shadow +
    '<path d="M111 76C247 69 546 61 676 73Q723 78 729 111L724 220Q718 250 670 256L141 267Q79 266 76 232V119Q78 89 111 76Z" fill="url(#ce-darkwood)" stroke="#aa6943" stroke-width="3"/>' +
    '<path d="M110 75C237 68 530 58 673 69Q718 73 726 105L718 199Q711 228 667 233L136 248Q82 248 79 217V116Q81 87 110 75Z" fill="url(#ce-wood)" stroke="#f2bb78" stroke-width="3"/>' +
    '<path d="M129 88Q369 73 666 83M123 230Q405 215 668 219M150 156Q296 147 565 146M150 175Q355 165 605 164" fill="none" stroke="#914d33" stroke-width="2" opacity=".52"/>' +
    '<path d="M101 93Q80 110 86 153V212Q92 232 122 238L137 232 136 89Z M675 82Q713 85 719 112L711 200Q706 220 669 223L650 223 656 83Z" fill="url(#ce-darkwood)" stroke="#ba865b" stroke-width="2"/>' +
    '<path d="M93 135q26 13 36-18m-37 80q26-24 38-9m541-68q38 7 41 34m-46 39q25-22 41-19" fill="none" stroke="#d7a367" stroke-width="2"/>' +
    guzhengStrings + '<circle class="ce-ring" cx="552" cy="161" r="30" fill="none" stroke="#ffeeae" stroke-width="1.6"/>';
  const frets = [79, 91, 104, 118, 132, 147, 160, 174].map((y,i) =>
    '<path d="M' + (388 - i * .6) + ' ' + y + 'h' + (24 + i * 1.2) + '" stroke="#714431" stroke-width="3"/>'
  ).join('');
  const pipa = '<ellipse cx="398" cy="309" rx="99" ry="9" fill="#150e13" opacity=".5"/>' +
    '<g transform="rotate(18 399 190)">' +
    '<path d="M389 34Q382 19 400 14Q420 19 412 38L414 138Q414 162 440 182Q486 216 468 265Q452 307 401 308Q350 307 331 266Q311 221 356 184Q383 164 385 139Z" fill="url(#ce-darkwood)" stroke="#d69561" stroke-width="4"/>' +
    '<path d="M388 67H413L415 141Q420 165 444 188Q474 213 462 255Q450 294 401 299Q352 294 337 256Q322 215 356 188Q383 165 385 140Z" fill="url(#ce-wood)" stroke="#f4c081" stroke-width="2"/>' +
    '<path d="M380 44H420M380 57H420" stroke="#d99868" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M374 246Q401 225 428 246M365 252Q401 268 437 252M373 267Q401 281 429 267" fill="none" stroke="#85472f" stroke-width="2"/>' +
    frets + '<path d="M380 243h41v10h-41Z" fill="#633529" stroke="#d89c64" stroke-width="2"/>' +
    [391,397,404,410].map(x => '<path class="ce-string" d="M' + x + ' 38V245" stroke="#fff0c3" stroke-width="1.3"/>').join('') +
    '<circle class="ce-ring" cx="400" cy="218" r="34" fill="none" stroke="#fff0b5" stroke-width="2"/></g>';
  const erhu = '<ellipse cx="414" cy="300" rx="105" ry="9" fill="#160e15" opacity=".45"/>' +
    '<path d="M371 260L412 247 452 265 452 288 413 307 370 289Z" fill="url(#ce-darkwood)" stroke="#bf8457" stroke-width="3"/>' +
    '<path d="M413 247L452 265 452 288 413 307 395 288 395 264Z" fill="#ddae73" stroke="#f1ca88" stroke-width="2"/>' +
    '<path d="M413 247L452 265 452 288 413 307 395 288 395 264Z" fill="url(#ce-mesh)" opacity=".6"/>' +
    '<path d="M397 268L396 59Q399 32 413 34Q429 35 431 22" stroke="#5a302a" stroke-width="17" stroke-linecap="round" fill="none"/>' +
    '<path d="M395 254V68Q397 43 411 39" stroke="#d88959" stroke-width="2" fill="none"/>' +
    '<path d="M371 63l44 2m-43 24 44 2" stroke="#c8845a" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M410 70l4 215m3-190 2 190" stroke="#ffeabc" stroke-width="2" class="ce-string"/>' +
    '<path d="M408 272h16" stroke="#7e4d30" stroke-width="5" stroke-linecap="round"/>' +
    '<g id="ce-bow-drawing"><path d="M194 193Q359 221 596 198" fill="none" stroke="#bd7952" stroke-width="7" stroke-linecap="round"/><path class="ce-focus" d="M194 193L596 198" stroke="#ffe9b4" stroke-width="2"/></g>' +
    '<circle class="ce-ring" cx="416" cy="197" r="25" fill="none" stroke="#ffdba0" stroke-width="2"/>' +
    '<circle id="ce-erhu-finger" cx="415" cy="113" r="7" fill="#f4c589" stroke="#412527" stroke-width="2"/>';
  const holesDrawing = Array.from({length: 6}, (_, i) =>
    '<circle id="ce-hole-' + i + '" cx="' + (316 + 54 * i) + '" cy="175" r="11" fill="#30221f" stroke="#8c6836" stroke-width="3"/>'
  ).join('');
  const dizi = '<ellipse cx="400" cy="228" rx="318" ry="13" fill="#1e1117" opacity=".38"/>' +
    '<path d="M94 148H705Q723 149 724 167V187Q723 202 706 202H93Q75 201 75 184V164Q76 148 94 148Z" fill="url(#ce-bamboo)" stroke="#f7ca83" stroke-width="2"/>' +
    '<path d="M92 157H703M89 193H705" stroke="#ffe8a7" stroke-width="2" opacity=".53"/>' +
    '<line id="ce-air-column" x1="169" y1="191" x2="701" y2="191" stroke="#fff0ba" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M110 150v50m19-50v50m111-50v50m128-50v50m162-50v50m103-50v50m46-50v50m17-50v50" stroke="#7a372c" stroke-width="5"/>' +
    '<ellipse cx="169" cy="175" rx="16" ry="11" fill="#30211c" stroke="#895f37" stroke-width="3"/>' +
    '<circle class="ce-focus" cx="212" cy="175" r="12" fill="#ffedbc" stroke="#a77547" stroke-width="3"/>' +
    holesDrawing +
    '<g class="ce-air" fill="none" stroke="#c5bd98" stroke-width="2" stroke-linecap="round"><path d="M153 121Q206 86 255 113T360 113T447 104"/><path d="M165 132Q215 108 257 127T370 126T461 119"/><path d="M177 106Q215 65 258 88T366 93"/></g>' +
    '<path d="M686 199q12 32-8 48m8-48q34 24 28 46m-28-46q20 38 12 51" stroke="#ba604c" stroke-width="3" fill="none"/>';
  const bolts = Array.from({length: 8}, (_, i) => {
    const a = Math.PI * i / 4;
    return '<circle cx="' + (233 + 90 * Math.cos(a)) + '" cy="' + (134 + 43 * Math.sin(a)) + '" r="3.7" fill="#e7b976"/>';
  }).join('');
  const percussion = shadow +
    '<path d="M463 251V57H664V251M440 253h46m155 0h47" fill="none" stroke="#9c673e" stroke-width="10" stroke-linecap="round"/>' +
    '<path d="M507 58l7 39m109-39-7 39" stroke="#e4bc7c" stroke-width="4"/>' +
    '<circle cx="566" cy="166" r="84" fill="url(#ce-brass)" stroke="#f0ce82" stroke-width="4"/>' +
    '<circle cx="566" cy="166" r="69" fill="none" stroke="#f4ca81" stroke-width="2" opacity=".68"/>' +
    '<circle class="ce-ring ce-gong-ring" cx="566" cy="166" r="49" fill="none" stroke="#fff0ac" stroke-width="2"/>' +
    '<path d="M140 129Q231 172 325 129L317 222Q294 257 231 256Q166 253 148 222Z" fill="#943e35" stroke="#d28453" stroke-width="3"/>' +
    '<path d="M156 221Q232 253 310 219m-163-57q85 39 171-1" fill="none" stroke="#e7ab65" stroke-width="3"/>' +
    '<ellipse cx="233" cy="134" rx="94" ry="48" fill="url(#ce-skin)" stroke="#724c36" stroke-width="4"/>' +
    bolts + '<ellipse class="ce-ring ce-drum-ring" cx="233" cy="134" rx="58" ry="29" fill="none" stroke="#fff0ac" stroke-width="2"/>';
  const figures = {guzheng, pipa, erhu, dizi, percussion};
  const view = {guzheng: '46 52 708 245', pipa: '232 5 325 322', erhu: '155 8 490 312',
    dizi: '49 59 699 200', percussion: '100 38 604 252'};
  // Numbered locations match the instrument’s labels in the explanation panel.
  const parts = {
    guzheng: [[235, 61, 268, 104], [566, 55, 555, 123]],
    pipa: [[508, 188, 399, 207], [327, 109, 414, 131]],
    erhu: [[541, 145, 514, 197], [485, 236, 421, 255]],
    dizi: [[213, 92, 212, 158], [511, 100, 486, 158]],
    percussion: [[180, 68, 204, 101], [628, 94, 606, 132]]
  };
  function pins(id) {
    return parts[id].map(([x, y, toX, toY], i) =>
      '<g class="ce-part-pin"><path d="M' + x + ' ' + y + 'L' + toX + ' ' + toY +
      '" fill="none" stroke="#fff0d5" stroke-width="2.5"/><circle cx="' + x + '" cy="' + y +
      '" r="21" fill="#5b392b" stroke="#fff0d5" stroke-width="2.5"/><text x="' + x + '" y="' + y +
      '" fill="#fff0d5" text-anchor="middle" dominant-baseline="central" font-size="32">' + (i + 1) + '</text></g>'
    ).join('');
  }
  ChineseEnsemble.figure = id =>
    '<svg class="ce-drawing" viewBox="' + view[id] + '" aria-hidden="true">' + defs + figures[id] + pins(id) + '</svg>';
})();
