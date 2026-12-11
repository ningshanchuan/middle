/* Original scene art for Platform Zero. Coordinates describe a 640 × 520 stage. */
window.DramaArt = (() => {
  const TAU = Math.PI * 2;
  function easeOut(value) {
    const progress = Math.max(0, Math.min(1, value));
    return 1 - (1 - progress) ** 3;
  }

  function box(ctx, x, y, w, h, r, color) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function dot(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function shape(ctx, color, points, stroke = 0) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(point => ctx.lineTo(...point));
    if (stroke) {
      ctx.lineWidth = stroke;
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      ctx.stroke();
    } else {
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }
  }

  function gradient(ctx, x, y, y2, colors) {
    const fill = ctx.createLinearGradient(x, y, x, y2);
    colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
    return fill;
  }

  function glow(ctx, x, y, r, center) {
    const fill = ctx.createRadialGradient(x, y, 0, x, y, r);
    fill.addColorStop(0, center);
    fill.addColorStop(1, 'transparent');
    ctx.fillStyle = fill;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function star(ctx, x, y, r, color) {
    shape(ctx, color, [[x, y-r], [x+r*.25, y-r*.25], [x+r, y], [x+r*.25, y+r*.25],
      [x, y+r], [x-r*.25, y+r*.25], [x-r, y], [x-r*.25, y-r*.25]]);
  }

  function skyline(ctx, light, roof) {
    const dawn = light === 'dawn';
    const twilight = light === 'twilight';
    const sky = dawn ? ['#514a71', '#e78a83', '#ffd29a']
      : twilight ? ['#25203e', '#59527f', '#ac778e'] : ['#101831', '#243861', '#6a6490'];
    ctx.fillStyle = gradient(ctx, 0, 0, 346, sky);
    ctx.fillRect(-600, -500, 1840, 1050);
    for (let i = 0; i < 40; i++) {
      const x = (i * 173) % 760 - 56;
      const y = (i * 53) % 245 + 12;
      dot(ctx, x, y, i % 5 === 0 ? 1.6 : .75, dawn ? '#ffdec287' : '#dfe5ffad');
    }
    const sun = dawn ? '#ffe299' : '#eef3f6';
    glow(ctx, 404, 126, 106, dawn ? '#ffc78080' : '#d0d9ff5c');
    dot(ctx, 404, 126, 39, sun);
    if (!dawn) {
      dot(ctx, 390, 116, 8, '#dbe2f2');
      dot(ctx, 415, 141, 5, '#dbe2f2');
      dot(ctx, 420, 111, 2.7, '#dbe2f2');
    }
    shape(ctx, dawn ? '#9d667b' : '#404466', [[-580,348], [-30,301], [67,270], [137,292], [222,242],
      [320,291], [397,266], [477,292], [576,238], [705,299], [1260,340], [1260,400], [-580,400]]);
    const city = dawn ? '#875b76' : '#344166';
    for (let i = -8; i < 26; i++) {
      const x = i * 34;
      const h = 16 + (Math.abs(i * 43) % 62);
      box(ctx, x, 330-h, 27, h, [2,2,0,0], city);
      if (i % 4 === 0) box(ctx, x+12, 319-h, 2, 12, 1, city);
      for (let y = 336-h; y < 323; y += 9) {
        box(ctx, x+6, y, 3, 3, 1, '#ffd2a85c');
        if (i % 3) box(ctx, x+17, y, 3, 3, 1, '#ffd2a862');
      }
    }
    if (roof) {
      shape(ctx, '#9e9ec355', [[-650,307], [1270,307]], 3);
      for (let x = -120; x < 690; x += 116) {
        shape(ctx, '#253452', [[x,303],[x,364]], 7);
        dot(ctx, x, 303, 4, '#ffcc97');
      }
    }
  }

  function concourse(ctx, dawn) {
    const beam = dawn ? '#4c394e' : '#1a223b';
    ctx.strokeStyle = beam;
    ctx.lineWidth = 21;
    ctx.beginPath();
    ctx.moveTo(139, 340);
    ctx.lineTo(139, 172);
    ctx.bezierCurveTo(139, 33, 498, 33, 498, 172);
    ctx.lineTo(498, 340);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffc4aa50';
    ctx.translate(0, 6);
    ctx.stroke();
    ctx.translate(0, -6);
    shape(ctx, beam, [[-580,-100],[108,-100],[159,18],[86,112],[-580,159]]);
    shape(ctx, beam, [[500,20],[555,-100],[1270,-100],[1270,157],[566,111]]);
    shape(ctx, '#f6ad8b52', [[-580,161],[86,111],[159,17]], 3);
    shape(ctx, '#f6ad8b52', [[500,17],[566,109],[1270,157]], 3);
    for (const x of [-30, 71, 159, 478, 567, 666]) {
      box(ctx, x-8, 145, 16, 212, 3, beam);
      box(ctx, x-11, 293, 22, 62, 3, dawn ? '#503b50' : '#252942');
      box(ctx, x-3, 172, 6, 43, 3, '#ffcd9b');
      glow(ctx, x, 192, 37, '#ffba7e56');
    }
    box(ctx, -600, 326, 1850, 12, 0, '#1a223c');
    for (let x = -110; x < 750; x += 27) box(ctx, x, 316, 2.5, 22, 1, '#202741');
    box(ctx, -600, 314, 1850, 3, 0, '#aaa4bf69');
  }

  function floor(ctx, dawn, lit, time, cinematic) {
    ctx.fillStyle = gradient(ctx, 0, 333, 520, dawn ? ['#7b5368','#362b43'] : ['#45425f','#1f263f']);
    ctx.fillRect(-600, 333, 1840, 900);
    for (let x = -230; x <= 870; x += 74) {
      shape(ctx, '#c6bfdd24', [[320+(x-320)*.16, 334], [x, 560]], 1.6);
    }
    for (const y of [339, 351, 370, 396, 439, 506]) {
      shape(ctx, '#ffd1c024', [[-600,y],[1240,y]], 1.1);
    }
    const power = lit ? '#ffc477a8' : '#e1a88c35';
    shape(ctx, power, [[-150, 421],[822, 421]], 3);
    shape(ctx, '#ffbe942f', [[-150, 429],[822, 429]], 2);
    for (let x = -154; x < 801; x += 13) box(ctx, x, 416, 7, 2, 1, power);
    if (lit && time > .1) {
      ctx.save();
      ctx.translate(320, 433);
      ctx.scale(1, .28);
      glow(ctx, 0, 0, 180, '#ffd997aa');
      ctx.restore();
      const spark = 130 + easeOut((time - .1) / 1.55) * 370;
      if (cinematic) {
        const tail = spark - 166;
        const streak = ctx.createLinearGradient(tail, 420, spark, 420);
        streak.addColorStop(0, '#ff9e6400');
        streak.addColorStop(.64, '#ffb97591');
        streak.addColorStop(1, '#fff2bb');
        shape(ctx, streak, [[tail, 421], [spark - 35, 423], [spark, 420], [spark - 35, 417]]);
        glow(ctx, spark, 420, 68, '#ffc58096');
      }
      glow(ctx, spark, 420, 39, '#ffe3a399');
      star(ctx, spark, 420, 9, '#fff1b7');
      for (let i = 0; i < 16; i++) {
        const x = 185 + (i * 73) % 275;
        const y = 419 - (i * 13 + time * (10 + i % 4)) % 86;
        star(ctx, x, y, 1.5 + i % 4, i % 3 ? '#ffde9abe' : '#fff5d9');
      }
    }
  }

  function train(ctx, progress, door, time) {
    const x = 67 + (1-progress)*515;
    ctx.save();
    ctx.translate(x, 0);
    box(ctx, 0, 247, 545, 107, 24, '#332f54');
    box(ctx, 3, 251, 536, 86, 19, gradient(ctx, 0, 250, 337, ['#544766','#b56579','#632f58']));
    shape(ctx, '#ffb891', [[12,259], [525,259]], 2);
    for (let i = 0; i < 6; i++) {
      const dx = i * 88 + 18;
      box(ctx, dx, 272, 60, 38, 9, '#2b2942');
      box(ctx, dx+4, 276, 52, 30, 6, gradient(ctx, 0, 276, 306, ['#ffb577', '#fff0ad']));
      shape(ctx, '#fff5cc72', [[dx+13,306],[dx+30,276]], 4);
    }
    box(ctx, 285, 261, 65, 82, 10, '#372d48');
    if (door > 0) {
      const half = 25 * door;
      box(ctx, 317-half, 265, half*2, 74, 6, '#ffdd8f');
      glow(ctx, 317, 307, 30 + door*56, '#ffcf8294');
      shape(ctx, '#ffbd8b46', [[317-half,339],[317+half,339],[317+92*door,415],[317-81*door,415]]);
      if (time > 1.55) {
        glow(ctx, 317, 290, 16, '#9ffff7b8');
        star(ctx, 317, 290, 8, '#e8fff0');
      }
    }
    if (door < 1) {
      const panelWidth = 28 - 24 * door;
      box(ctx, 289, 264, panelWidth, 77, 5, '#a65976');
      box(ctx, 345-panelWidth, 264, panelWidth, 77, 5, '#a65976');
    }
    box(ctx, 8, 318, 276, 4, 2, '#ffbb99');
    box(ctx, 351, 318, 181, 4, 2, '#ffbb99');
    ctx.restore();
  }

  function robot(ctx, x, y, scale, mood, blue, back, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const shell = blue ? ['#c5f8fa','#75d3d7','#4588ab'] : ['#fff5c4','#ffcf8c','#d98776'];
    const outline = '#25263e';
    const scarf = blue ? '#9f78df' : '#f67c7c';
    ctx.beginPath();
    ctx.ellipse(0, 7, 49, 10, 0, 0, TAU);
    ctx.fillStyle = '#110f27a6';
    ctx.fill();
    const bob = Math.sin(t * 3) * 1.4;
    box(ctx, -31, -29, 24, 34, 8, outline);
    box(ctx, 8, -29, 24, 34, 8, outline);
    box(ctx, -32, -8, 26, 10, 4, shell[2]);
    box(ctx, 8, -8, 26, 10, 4, shell[2]);
    ctx.translate(0, bob);
    shape(ctx, outline, [[-27,-61],[-44,-43],[-43,-31]], 13);
    shape(ctx, outline, [[26,-62],[43,-51],[48,-38]], 13);
    dot(ctx, -43, -33, 8, shell[1]);
    dot(ctx, 48, -38, 8, shell[1]);
    box(ctx, -35, -78, 70, 59, 19, outline);
    box(ctx, -31, -74, 62, 51, 15, gradient(ctx, 0, -74, -23, shell));
    if (!back) {
      box(ctx, -14, -58, 28, 20, 6, '#a65d6d');
      star(ctx, 0, -48, 7, '#fff8cf');
    }
    const sway = Math.sin(t*4) * 5;
    shape(ctx, '#512b49', [[-26,-77],[-44,-65],[-64,-72+sway],[-71,-50+sway],[-42,-47],[-14,-68]]);
    shape(ctx, scarf, [[-26,-74],[-43,-63],[-63,-68+sway],[-68,-53+sway],[-43,-50],[-18,-68]]);
    box(ctx, -36, -82, 72, 16, 7, '#512b49');
    box(ctx, -34, -83, 68, 12, 6, scarf);
    shape(ctx, outline, [[5,-140],[15,-161],[27,-166]], 4.5);
    dot(ctx, 28, -166, 6, '#ff986e');
    glow(ctx, 28, -166, 16, '#ffc9797a');
    box(ctx, -57, -126, 17, 32, 8, outline);
    box(ctx, 40, -126, 17, 32, 8, outline);
    box(ctx, -54, -123, 12, 23, 5, shell[2]);
    box(ctx, 43, -123, 12, 23, 5, shell[2]);
    box(ctx, -47, -151, 94, 76, 26, outline);
    box(ctx, -43, -147, 86, 68, 23, gradient(ctx, 0, -147, -80, shell));
    box(ctx, -32, -144, 63, 3, 2, '#ffffffa0');
    box(ctx, -36, -138, 72, 50, 18, back ? shell[2] : '#222b46');
    if (back) {
      for (const dx of [-9,0,9]) box(ctx, dx-2, -127, 4, 17, 2, '#40365986');
    } else {
      const eye = blue ? '#aff9fb' : '#ffe7a2';
      if (mood === 'surprised') {
        dot(ctx, -14, -116, 6, eye); dot(ctx, 14, -116, 6, eye);
        dot(ctx, 0, -102, 4, '#ffc585');
      } else if (mood === 'worried') {
        shape(ctx, eye, [[-21,-116],[-12,-120]], 4.5);
        shape(ctx, eye, [[12,-120],[21,-116]], 4.5);
        shape(ctx, '#ffc585', [[-5,-102],[0,-105],[5,-102]], 2.5);
      } else {
        box(ctx, -21, -120, 10, 7, 3.5, eye);
        box(ctx, 11, -120, 10, 7, 3.5, eye);
        shape(ctx, '#ffc585', [[-5,-104],[0,-101],[5,-104]], 2.5);
      }
      dot(ctx, -24, -105, 2.4, '#ff958a');
      dot(ctx, 24, -105, 2.4, '#ff958a');
    }
    ctx.restore();
  }

  function rain(ctx, t) {
    const strokes = '#c5e6ff60';
    for (let i = 0; i < 65; i++) {
      const x = ((i * 127) % 910) - 120;
      const y = ((i * 59 + t * (90 + i % 4 * 16)) % 590) - 35;
      shape(ctx, strokes, [[x,y],[x-7,y+16+(i%8)]], 1.1);
    }
  }

  function paper(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = '#e6b7a644';
    ctx.fillRect(-600, -250, 1840, 1000);
    ctx.restore();
    for (let i = 0; i < 850; i++) {
      const x = (i*233) % 947 - 153;
      const y = (i*113) % 634 - 45;
      ctx.fillStyle = i % 3 ? '#ffedcf31' : '#2c20344e';
      ctx.fillRect(x, y, 1 + i % 3, 1);
    }
  }

  function scene(canvas, options = {}) {
    const ctx = canvas.getContext('2d');
    const { beat = 'hook', shot = 'wide', angle = 'eye', mood = 'surprised', light = 'moon',
      weather = 'clear', subject = 'pip', setting = 'platform', lens = 'natural', style = 'glow', time = 0,
      cinematic = false } = options;
    const portrait = canvas.height > canvas.width;
    const base = Math.max(canvas.height/520, canvas.width/640);
    const framing = shot === 'close' ? 2.2 : shot === 'shoulder' ? 1.15 : 1;
    const push = cinematic ? 1 + .06 * easeOut(time / 3) : 1;
    const zoom = framing * (lens === 'wide' ? .82 : 1) * push;
    const focusY = shot === 'close' ? 273 : 260;
    const tilt = angle === 'low' ? 35 : angle === 'high' ? -37 : 0;
    const dawn = light === 'dawn';
    const lit = beat !== 'setup';
    ctx.setTransform(base*zoom, 0, 0, base*zoom, canvas.width/2 - 320*base*zoom, canvas.height/2 - (focusY-tilt)*base*zoom);
    ctx.save();
    ctx.translate(0, -tilt*.38);
    skyline(ctx, light, setting === 'roof');
    ctx.restore();
    if (setting === 'platform') concourse(ctx, dawn);
    floor(ctx, dawn, lit, time, cinematic);
    if (beat === 'twist' || beat === 'end') {
      const ending = beat === 'end';
      const arrival = cinematic ? easeOut(time / 3.1) : .28 + .72 * easeOut(time / 2.2);
      train(ctx, ending ? 1 : arrival, ending ? easeOut((time-.22)/1.25) : 0, time);
    }
    if (beat === 'twist') {
      shape(ctx, '#d7c4ff94', [[279,419],[316,409],[350,418],[316,429]], 2);
      dot(ctx, 316, 418, 2, '#fffacb');
    }
    const actorX = beat === 'end' ? 282 : 321;
    if (shot === 'shoulder') {
      robot(ctx, portrait ? 238 : 184, 525, 1.62, mood, subject === 'blue', true, time);
    } else {
      robot(ctx, actorX, 397, 1.05, mood, subject === 'blue', beat === 'end' && shot !== 'close', time);
    }
    if (weather === 'rain') rain(ctx, time);
    if (style === 'paper') paper(ctx);
    ctx.resetTransform();
    const vignette = ctx.createRadialGradient(canvas.width*.5, canvas.height*.45, canvas.width*.20,
      canvas.width*.5, canvas.height*.49, Math.max(canvas.width, canvas.height)*.65);
    vignette.addColorStop(0,'transparent');
    vignette.addColorStop(1,'#10132a66');
    ctx.fillStyle = vignette;
    ctx.fillRect(0,0,canvas.width,canvas.height);
  }

  function review(canvas, repaired) {
    const ctx = canvas.getContext('2d');
    ctx.setTransform(canvas.width/640,0,0,canvas.height/520,0,0);
    ctx.fillStyle = gradient(ctx,0,0,520,['#242d4d','#3d4665']);
    ctx.fillRect(0,0,640,520);
    for (let n = 0; n <= 640; n += 26) shape(ctx,'#bec3f019',[[n,0],[n,520]],1);
    for (let n = 0; n <= 520; n += 26) shape(ctx,'#bec3f019',[[0,n],[640,n]],1);
    const tile = (x,y,w,h) => {
      box(ctx,x,y,w,h,16,'#7281a5');
      box(ctx,x+2,y+2,w-4,h-4,15,'#212a46');
    };
    tile(26,38,280,228); tile(334,38,280,228); tile(26,283,588,210);
    const odd = name => !repaired.has(name);
    ctx.save();
    ctx.translate(112,179);
    const ink = '#24253d';
    const extraFinger = odd('hand');
    for (const [x,y] of [[2,-65],[29,-92],[55,-102],[81,-91],[103,-68], ...(extraFinger ? [[123,-51]] : [])]) {
      box(ctx,x,y,22,92,11,ink);
      box(ctx,x+3,y+3,16,82,8,'#ffcf96');
    }
    const palm = extraFinger ? 139 : 119;
    box(ctx,5,-25,palm,76,25,ink);
    box(ctx,8,-23,palm-6,70,23,'#ffcf96');
    box(ctx,23,20,palm-36,22,9,'#ae6382');
    star(ctx,61,-2,14,'#fff1b9');
    ctx.restore();
    box(ctx,369,98,209,84,12,'#86d9dd');
    box(ctx,373,102,201,76,10,'#172137');
    const zero = x => {
      box(ctx,x,121,24,39,11,'#c5f9f0');
      box(ctx,x+6,127,12,27,6,'#172137');
    };
    zero(449);
    if (odd('sign')) {
      shape(ctx,'#c5f9f0',[[467,134],[474,122],[485,124],[490,146],[503,139],[501,157],[488,168],[485,149],[477,151],[467,160]],5);
    } else {
      zero(480);
    }
    const sunX = 254;
    glow(ctx,sunX,330,58,'#ffc78179');
    dot(ctx,sunX,330,14,'#ffe29a');
    box(ctx,47,421,546,48,8,'#8c849b');
    shape(ctx,'#ffdea334',[[sunX,330],[147,421],[531,421]]);
    for (const x of [220,361]) {
      const shadow = odd('shadow') && x === 361 ? -82 : (x < sunX ? -55 : 92);
      shape(ctx,'#282a48',[[x-8,433],[x+6,433],[x+shadow+10,456],[x+shadow-8,456]]);
      box(ctx,x-7,392,14,43,4,'#f7b680');
      dot(ctx,x,389,10,'#ffc890');
    }
    ctx.resetTransform();
  }
  return { scene, review };
})();
