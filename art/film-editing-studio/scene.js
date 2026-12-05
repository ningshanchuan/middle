/* Six angles on a single scene. Progress is local to the current shot. */
window.FilmScene = (() => {
  const width = 800, height = 450;
  const random = index => {
    const value = Math.sin(index * 127.1 + 19.1) * 43758.5453;
    return value - Math.floor(value);
  };
  const grain = Array.from({length: 420}, (_, index) => [random(index) * width, random(index + 430) * height]);

  function shape(ctx, color, points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function ellipse(ctx, x, y, rx, ry, color, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function line(ctx, color, size, points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.lineWidth = size;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function gradient(ctx, stops, top = 0, bottom = height) {
    const fill = ctx.createLinearGradient(0, top, 0, bottom);
    for (const [offset, color] of stops) fill.addColorStop(offset, color);
    return fill;
  }

  function park(ctx, t) {
    ctx.fillStyle = gradient(ctx, [[0, '#30515a'], [.62, '#e3b78c'], [1, '#daa97e']]);
    ctx.fillRect(0, 0, width, height);
    ellipse(ctx, 580, 146, 46, 46, '#f9d49c');
    shape(ctx, '#917a72', [[0,201],[71,156],[124,173],[216,130],[293,176],[332,165],[428,217],[583,205],[641,164],[700,178],[800,146],[800,260],[0,260]]);
    shape(ctx, '#526769', [[0,202],[104,182],[225,213],[330,188],[456,246],[536,225],[614,234],[740,193],[800,208],[800,318],[0,318]]);
    ctx.fillStyle = gradient(ctx, [[0, '#61807a'], [.6, '#477671'], [1, '#283e46']], 245, height);
    ctx.fillRect(0, 245, width, 205);
    for (let i = 0; i < 62; i++) {
      const y = 247 + random(i + 53) * 190;
      const x = random(i + 2) * width + Math.sin(t * 4 + i) * 11;
      const glow = Math.max(0, 1 - Math.abs(x - 570) / 280);
      line(ctx, `rgba(255,209,146,${.05 + glow * .29})`, 1 + random(i) * 2, [[x,y],[x + 5 + random(i + 12) * 65,y]]);
    }
  }

  function leaf(ctx, x, y, scale, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-15, 0);
    ctx.quadraticCurveTo(-5, -13, 19, -2);
    ctx.quadraticCurveTo(1, 12, -15, 0);
    ctx.fill();
    line(ctx, '#173c3a88', 1, [[-15,0],[13,-2]]);
    ctx.restore();
  }

  function branches(ctx, x, y, scale, t, sway) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 6) * sway);
    ctx.scale(scale, scale);
    line(ctx, '#1d3737', 12, [[-55,-20],[54,35],[144,80],[290,102],[393,148]]);
    line(ctx, '#27463f', 5, [[148,80],[193,47],[226,11]]);
    line(ctx, '#27463f', 6, [[278,100],[302,125],[320,190]]);
    for (let i = 0; i < 53; i++) {
      const dx = 390 * random(i + 22);
      const dy = 15 + dx * .32 + (random(i + 200) - .5) * 134;
      leaf(ctx, dx, dy, .4 + random(i + 107) * 1.4,
        random(i + 87) * 3 + Math.sin(t * 7 + i) * sway * 3,
        ['#244c46','#426755','#64816a','#84936b','#ba9c62'][i % 5]);
    }
    ctx.restore();
  }

  function boat(ctx, x, y, scale, tilt = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.rotate(tilt);
    shape(ctx, '#f1cf98', [[-80,0],[-33,-41],[8,-27],[48,-56],[80,0]]);
    shape(ctx, '#fff2cf', [[-80,0],[-33,-41],[-12,-4],[48,-56],[62,-2]]);
    shape(ctx, '#d9a86f', [[-12,-4],[48,-56],[30,-8],[80,0]]);
    shape(ctx, '#f6e4ba', [[-80,0],[80,0],[47,26],[-48,26]]);
    shape(ctx, '#c6a47c', [[-48,26],[47,26],[80,0],[50,12],[-62,13]]);
    line(ctx, '#fef3d7', 1.5, [[-76,1],[76,1]]);
    ctx.restore();
  }

  function wood(ctx, edge = 600) {
    shape(ctx, gradient(ctx, [[0, '#ba8263'], [1, '#825340']], 320, 450),
      [[-50,327],[edge - 81,315],[edge,384],[edge + 5,450],[-50,450]]);
    shape(ctx, '#4e3430', [[-50,386],[edge,384],[edge + 5,415],[-50,424]]);
    line(ctx, '#e2ae7c', 2, [[-50,385],[edge,383]]);
    for (let i = 0; i < 28; i++) {
      const x = random(i + 4) * (edge - 140);
      const y = 332 + random(i + 20) * 48;
      line(ctx, i % 3 === 0 ? '#f0bd864a' : '#59332554', 1.4,
        [[x,y],[x + 32,y - 1],[x + 58,y + 1],[x + 100,y]]);
    }
  }

  function hand(ctx, x, y, open) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#d8a078';
    ctx.beginPath();
    ctx.moveTo(200,55);
    ctx.bezierCurveTo(144,39,115,10,89,-5);
    ctx.bezierCurveTo(69,-18,52,-20,30,-18);
    ctx.bezierCurveTo(21,-16,-16,-16,-22,-4 - open);
    ctx.bezierCurveTo(-25,3 - open,3,4,23,5);
    ctx.bezierCurveTo(38,9,20,17,2,18);
    ctx.bezierCurveTo(-16,18,-35,13,-39,21);
    ctx.bezierCurveTo(-43,31,-6,44,17,45);
    ctx.bezierCurveTo(47,47,67,38,89,45);
    ctx.lineTo(169,104);
    ctx.closePath();
    ctx.fill();
    line(ctx, '#a97058', 2.3, [[9,23],[27,24],[46,20],[61,15]]);
    shape(ctx, '#253b49', [[116,10],[211,38],[330,101],[330,222],[157,123],[92,58]]);
    shape(ctx, '#47716e', [[116,10],[143,18],[117,78],[92,58]]);
    line(ctx, '#729491', 2, [[128,15],[103,65]]);
    ctx.restore();
  }

  function wide(ctx, t, hero) {
    park(ctx, t);
    shape(ctx, '#273f40', [[0,337],[120,325],[270,348],[415,365],[578,350],[800,373],[800,450],[0,450]]);
    shape(ctx, '#98745d', [[0,376],[140,365],[365,396],[554,379],[800,397],[800,450],[0,450]]);
    for (let i = 0; i < 56; i++) {
      const x = random(i + 128) * width;
      const y = 393 + random(i + 144) * 57;
      line(ctx, '#dfb48c3f', 1.3, [[x,y],[x + 5 + random(i) * 13,y - 1]]);
    }
    const x = hero ? 245 : 310;
    const y = hero ? 286 : 300;
    line(ctx, '#263637', 11, [[x + 30,y + 50],[x + 20,y + 104]]);
    line(ctx, '#263637', 11, [[x + 236,y + 52],[x + 249,y + 104]]);
    shape(ctx, '#805741', [[x,y - 23],[x + 218,y - 34],[x + 235,y + 34],[x + 20,y + 41]]);
    line(ctx, '#be926a', 4, [[x + 2,y - 19],[x + 218,y - 29]]);
    line(ctx, '#5b4539', 4, [[x + 10,y + 1],[x + 227,y - 8]]);
    shape(ctx, '#c3936c', [[x + 20,y + 35],[x + 235,y + 25],[x + 277,y + 51],[x + 45,y + 62]]);
    shape(ctx, '#6c4738', [[x + 45,y + 62],[x + 277,y + 51],[x + 275,y + 61],[x + 45,y + 73]]);
    ellipse(ctx, x + 166, y + 43, 34, 5, '#59443655');
    boat(ctx, x + 164, y + 35, hero ? .6 : .43);
    branches(ctx, -4, 0, 1.06, t, .025);
    branches(ctx, 715, -22, .69, t, .02);
    for (let i = 0; i < 19; i++) {
      const x = random(i + 27) * 130, y = 452 - random(i + 122) * 48;
      leaf(ctx, x, y, 1 + random(i) * 1.7, -.6, '#233d38');
    }
  }

  function draw(canvas, shot, t = 0) {
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(canvas.width / width, canvas.height / height);
    if (shot === 'wide' || shot === 'hero') {
      wide(ctx, t, shot === 'hero');
    } else {
      park(ctx, t);
      if (shot === 'wind') {
        branches(ctx, 5, 38, 1.75, t, .17);
        for (let i = 0; i < 12; i++) {
          const x = (80 + random(i + 45) * 780 + 365 * t) % 875;
          leaf(ctx, x, 145 + random(i + 19) * 244 - Math.sin(t * 4 + i) * 21,
            .42 + random(i) * .34, .7 + t * 8 + i, i % 2 ? '#ac8653' : '#d0ad6e');
        }
      } else if (shot === 'boat' || shot === 'slip') {
        const slips = shot === 'slip';
        const x = slips ? 449 + 146 * t : 363;
        const y = slips ? 316 + 12 * t + 60 * Math.max(0, t - .68) : 296;
        wood(ctx, slips ? 556 : 794);
        ellipse(ctx, Math.min(x, 500), 341, 104, 13, '#302c2b64');
        boat(ctx, x, y, slips ? 1.24 : 1.65, slips ? .52 * Math.pow(t, 3) : 0);
      } else {
        const caught = shot === 'catch';
        const lift = caught ? -26 * t : 0;
        if (!caught) {
          wood(ctx, 306);
          boat(ctx, 252, 283, 1.15);
        }
        const x = caught ? 352 : 562 - 190 * t;
        const y = (caught ? 317 : 309 - 21 * t) + lift;
        hand(ctx, x, y, caught ? 0 : 9);
        if (caught) boat(ctx, x + 33, y - 32, 1.18, -.09);
      }
    }
    const vignette = ctx.createRadialGradient(397, 218, 115, 397, 218, 452);
    vignette.addColorStop(0, '#10202400');
    vignette.addColorStop(1, '#10202482');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#fff0c91d';
    for (const [x, y] of grain) ctx.fillRect(x, y, 1.15, 1.15);
    ctx.restore();
  }

  return {draw};
})();
