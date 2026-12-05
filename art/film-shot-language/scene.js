/* Original greenhouse illustration. Each view uses the same character, props and light. */
window.drawFilmFrame = (() => {
  const W = 960, H = 540;
  let g;

  function path(fill, instructions, stroke, width = 1) {
    const shape = new Path2D(instructions);
    if (fill) { g.fillStyle = fill; g.fill(shape); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(shape); }
  }

  function rect(x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }

  function oval(x, y, rx, ry, color, rotation = 0) {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, rx, ry, rotation, 0, 2 * Math.PI);
    g.fill();
  }

  function gradient(x, y, endX, endY, colors) {
    const fill = g.createLinearGradient(x, y, endX, endY);
    colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
    return fill;
  }

  function at(x, y, scale, draw) {
    g.save();
    g.translate(x, y);
    g.scale(scale, scale);
    draw();
    g.restore();
  }

  function glass() {
    rect(0, 0, W, H, gradient(0, 20, 0, 430, ['#b1d1be', '#f0dea2', '#a3b98e']));
    oval(720, 89, 42, 42, '#fcf0ba');
    path('#96b69b', 'M0 240 Q72 146 164 225 Q277 283 381 177 Q459 111 560 178 Q644 232 709 188 Q815 118 960 199 V540 H0Z');
    path('#7a9e87', 'M0 271 Q70 249 122 212 Q185 175 258 234 Q298 253 369 234 Q451 199 521 244 Q622 296 715 237 Q819 189 960 264 V540 H0Z');
    path('#e9f5d448', 'M104 0H184L330 425H240Z M463 0H496L647 414H608Z M805 0H882L960 224V394Z');
  }

  function pot() {
    oval(6, 19, 41, 9, '#193c3042');
    path('#b86647', 'M-34 -26H34L25 12Q0 25 -24 12Z');
    path('#db9564', 'M-31 -23H8L4 17Q-13 17 -24 12Z');
    oval(0, -28, 36, 8, '#e9a574');
    oval(0, -29, 28, 4, '#634b38');
    path(null, 'M1 -28Q-2 -71 -28 -96M5 -28Q17 -70 49 -76M-3 -29Q-11 -59 5 -112M-6 -29Q-16 -61 -44 -62', '#284c3a', 3);
    path('#3e7456', 'M-13 -66Q-60 -69 -56 -91Q-26 -101 -13 -66Z M7 -63Q24 -96 57 -87Q55 -66 7 -63Z M-7 -79Q-31 -105 -10 -137Q4 -129 4 -107Z');
    path('#5a8860', 'M-6 -51Q-39 -40 -56 -63Q-45 -76 -6 -51Z M0 -88Q2 -119 23 -127Q34 -94 0 -88Z M12 -58Q36 -72 51 -55Q42 -44 12 -58Z');
    path(null, 'M-14 -68L-46 -87M8 -64L47 -83M-7 -83L-11 -126M1 -89L21 -120M-11 -53L-49 -62', '#a4ad70', 1.3);
  }

  function pinwheel() {
    path(null, 'M2 0L-4 130', '#506245', 8);
    path(null, 'M0 4L-6 130', '#e6c483', 3);
    path(null, 'M1 8C-22 36 -50 19 -62 35S-95 47 -107 43', '#aa5042', 7);
    const colors = ['#f5c755', '#e5a63d', '#f9d677', '#df9843'];
    for (let i = 0; i < 4; i++) {
      g.save();
      g.rotate((i + 0.12) * Math.PI / 2);
      path(colors[i], 'M0 1L-41 -44Q-16 -49 56 -57Q23 -33 12 -8Z');
      path('#fff0a27a', 'M0 1L-40 -44L3 -29Q10 -12 0 1Z');
      path('#75482e37', 'M0 1Q19 -19 56 -57L31 -29Q21 -12 12 -8Z');
      g.restore();
    }
    oval(0, 0, 8, 8, '#83574a');
    oval(-1, -2, 3, 3, '#f5daa2');
  }

  function mira() {
    // The silhouette, sleeves and both hands stay the same in the wide and medium frames.
    path('#494e59', 'M-46 101Q-41 143 -31 187H-9L-7 136L11 185H32L24 98Z');
    path('#283b37', 'M-32 181Q-30 176 -9 182L1 190Q1 197 -36 197Z M11 181Q18 175 31 181L46 190Q47 198 10 197Z');
    path('#315b53', 'M-37 30Q-26 19 -13 18L14 20Q33 22 39 44L27 73L30 109Q-10 121 -47 105L-43 62Z');
    path('#417972', 'M-38 32Q-22 38 -22 56L-28 87Q-11 94 9 89L12 101Q-22 112 -41 101Q-51 94 -47 68Z');
    path('#b97356', 'M-13 5L9 6L15 24Q0 40 -19 24Z');
    g.save();
    g.translate(0, 10);
    g.rotate(-0.15);
    g.translate(0, -10);
    path('#d79c72', 'M-21 -40Q-2 -58 19 -41Q28 -29 27 -18L34 -11Q36 -8 27 -5L26 5Q24 17 12 16L-4 10L-16 1Z');
    path('#302c32', 'M-17 -49Q6 -58 20 -43Q23 -39 24 -31Q6 -42 -4 -24Q-9 -22 -10 -12Q-15 -16 -15 -6L-19 2Q-29 -2 -32 -19Q-38 -39 -17 -49Z');
    oval(-26, -33, 14, 15, '#302c32');
    path(null, 'M15 -23Q19 -28 23 -26 M18 -19Q22 -22 25 -21', '#433536', 2);
    path(null, 'M18 4Q22 5 25 3', '#954f41', 1.6);
    g.restore();
    path(null, 'M-24 36Q-6 49 11 40 M-39 101Q-14 112 27 103', '#8aa890', 2);
    path('#d79c72', 'M28 54Q36 57 46 65Q49 70 41 75Q34 75 23 65Z');
    path('#d39069', 'M4 88Q15 86 22 90Q27 97 19 100L7 101Z');
    path(null, 'M28 79Q21 62 33 63Q45 64 47 79 M45 86Q63 84 67 68', '#d7af58', 5);
    path('#d7af58', 'M22 76H48L52 101Q38 109 16 102Z M60 68L73 68L72 62L65 61Z');
    path('#efcd75', 'M23 77H31L29 103L18 101Z');
  }

  function wide() {
    glass();
    path('#567f70', 'M0 0H960V29H0Z M0 313L960 238V265L0 345Z');
    path(null, 'M14 0L38 326 M203 0L217 317 M399 0L414 303 M591 0L604 286 M785 0L799 273 M948 0L957 246', '#4a7468', 9);
    path(null, 'M0 142L960 113 M0 159L960 130', '#8ab19a', 4);
    path('#a9c9a47a', 'M721 118L912 107L873 31L733 41Z', '#557f6c', 6);
    path(null, 'M721 118L737 146L910 134L912 107', '#446c60', 5);
    path(gradient(0, 275, 0, 540, ['#a98268', '#dcb38a', '#bc9375']), 'M0 343L960 260V540H0Z');
    path('#f8d8a17a', 'M624 294L821 278L918 540H438Z');
    path(null, 'M0 412L960 308 M0 494L960 383 M130 540L284 319 M375 540L466 307 M615 540L647 292 M851 540L812 277', '#775e4e69', 2.3);
    path('#543e3270', 'M46 428L300 386L390 414L128 468Z M648 411L788 353L892 383L760 445Z');
    path('#654d3d', 'M32 342L277 307L276 382L254 384L255 343L73 373L72 425L53 427Z');
    path('#9d7152', 'M21 329L237 290L306 313L80 357Z', '#6d5141', 3);
    at(157, 318, 0.66, pot);
    at(245, 311, 0.53, pot);
    at(80, 338, 0.78, pot);
    oval(426, 425, 60, 11, '#71554560', -0.15);
    at(417, 262, 0.81, mira);
    path('#6d5543', 'M679 320L751 298L811 317V382L750 413L678 389Z');
    path('#b18a60', 'M677 319L749 292L811 316L748 349Z M684 333L743 355V405L684 386Z');
    path(null, 'M685 353L741 371L808 344 M685 372L741 391L808 363', '#6f5744', 3);
    at(742, 225, 0.7, pinwheel);
    at(880, 454, 1.08, pot);
    at(935, 498, 1.42, pot);
  }

  function medium() {
    glass();
    path(null, 'M252 0V481 M592 0V486 M929 0V481 M0 163H960 M0 451H960', '#547c70', 14);
    path('#9d765b', 'M0 475L960 464V540H0Z');
    path('#79543e', 'M0 402L200 391L271 421V437L0 454Z');
    at(132, 407, 1.48, pot);
    at(471, 183, 2.92, mira);
    path('#fceabd32', 'M639 0H778L960 355V441Z');
  }

  function close() {
    glass();
    path(null, 'M89 540L229 0 M726 540L864 0 M0 258L960 351', '#5a8779', 13);
    path('#eaf4cc55', 'M545 0H750L674 350L472 296Z');
    path('#edddb490', 'M687 62L960 14V114L698 168Z', '#577e6b', 9);
    path(null, 'M687 62L667 149L698 168', '#496a59', 7);
    at(533, 245, 3.08, pinwheel);
    path(null, 'M633 87Q711 113 736 176 M378 355Q413 401 488 420', '#fff2c4a9', 4);
    path(null, 'M665 84Q721 108 756 160 M369 382Q411 427 477 442', '#fff2c46f', 2);
  }

  const texture = document.createElement('canvas');
  texture.width = 160;
  texture.height = 160;
  const grain = texture.getContext('2d');
  const pixels = grain.createImageData(160, 160);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const seed = (Math.imul(i + 1, 1597334677) >>> 16) & 255;
    const tone = seed < 128 ? 10 : 250;
    pixels.data.set([tone, tone, tone, seed % 24], i);
  }
  grain.putImageData(pixels, 0, 0);

  return (canvas, index) => {
    if (canvas.dataset.frame === String(index)) return;
    canvas.dataset.frame = index;
    g = canvas.getContext('2d');
    [wide, medium, close][index]();
    rect(0, 0, W, H, g.createPattern(texture, 'repeat'));
  };
})();
