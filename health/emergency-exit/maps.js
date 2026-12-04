(() => {
  const canvas = document.querySelector('#routeMap');
  const ctx = canvas.getContext('2d');
  const darkMode = matchMedia('(prefers-color-scheme: dark)');
  let palette;

  function area(points, fill, edge) {
    trace(points);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function trace(points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(point => ctx.lineTo(...point));
  }

  function line(points, color, width, dash = []) {
    trace(points);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function tile(x, y, w, h, fill, edge = palette.edge) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 7);
    ctx.fillStyle = fill;
    ctx.fill();
    if (edge) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = edge;
      ctx.stroke();
    }
  }

  function circle(x, y, radius, fill) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function trees(points) {
    for (const [x, y] of points) {
      circle(x, y, 12, palette.edge);
      circle(x - 2, y - 2, 10, palette.leaf);
      circle(x - 4, y - 5, 5, palette.grass);
    }
  }

  function road(points) {
    line(points, palette.edge, 23);
    line(points, palette.path, 19);
  }

  function stripe(x, y, w, h) {
    tile(x, y, w, h, palette.risk, palette.riskEdge);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 7);
    ctx.clip();
    for (let offset = -h; offset < w; offset += 15) {
      line([[x + offset, y + h], [x + offset + h, y]], palette.riskEdge, 1.5);
    }
    ctx.restore();
  }

  function building(x, y, w, h) {
    tile(x + 5, y + 7, w, h, palette.shade, null);
    tile(x, y, w, h, palette.room, palette.wall);
  }

  function windowMark(x, y, w) {
    line([[x, y], [x + w, y]], palette.water, 11);
    line([[x, y], [x + w, y]], palette.path, 2);
  }

  function flood(step) {
    area([[0, 0], [320, 0], [289, 95], [284, 167], [245, 220], [194, 302], [228, 418], [0, 418]], palette.grass);
    for (let i = 0; i < 5; i++) {
      const d = i * 28;
      line([[0, 180 + d], [58 + d, 151 + d], [106 + d, 69 + d], [167 + d, 42 + d], [205 + d, 0]], palette.edge, 1);
    }
    area([[363, 0], [600, 0], [600, 418], [361, 418], [371, 346], [348, 299], [375, 243], [345, 179], [366, 101], [352, 62]], palette.water, palette.waterEdge);
    for (let i = 0; i < 6; i++) {
      const y = 38 + i * 64;
      line([[409, y], [453, y + 8], [497, y], [542, y + 8], [585, y + 1]], palette.waterEdge, 2);
    }
    road([[132, 333], [130, 248], [124, 129], [192, 104], [227, 158], [303, 222]]);
    road([[303, 222], [376, 231], [446, 250]]);
    stripe(363, 220, 116, 51);
    tile(333, 74, 83, 39, palette.furniture);
    for (let x = 343; x <= 410; x += 12) line([[x, 77], [x, 110]], palette.edge, 1.5);
    road([[300, 217], [306, 163], [341, 94]]);
    trees([[41, 48], [62, 64], [204, 55], [265, 31], [79, 187], [43, 217], [54, 352], [181, 358], [262, 347], [303, 304]]);
    if (step) {
      circle(205, 102, 15, palette.riskEdge);
      circle(205, 102, 7, palette.path);
      circle(416, 134, 10, palette.riskEdge);
      circle(416, 134, 5, palette.path);
    }
  }

  function quake(step) {
    tile(27, 56, 151, 306, palette.grass);
    building(163, 50, 390, 314);
    road([[207, 256], [166, 256], [123, 256], [112, 296], [65, 296]]);
    windowMark(455, 51, 77);
    tile(240, 96, 123, 62, palette.furniture);
    tile(247, 267, 100, 43, palette.furniture);
    for (const y of [111, 151, 191]) {
      tile(403, y, 66, 18, palette.furniture);
      for (let x = 416; x < 465; x += 10) line([[x, y + 3], [x, y + 15]], palette.edge, 1.5);
    }
    tile(447, 261, 81, 74, palette.shade);
    line([[489, 267], [489, 330]], palette.edge, 2);
    trees([[67, 98], [118, 85], [80, 151], [123, 320], [51, 333], [578, 375]]);
    if (!step) {
      for (const [x, y] of [[239, 176], [348, 175], [510, 92]]) {
        line([[x, y], [x - 7, y + 7], [x + 4, y + 12]], palette.riskEdge, 4);
      }
    }
  }

  function fire(step) {
    tile(28, 120, 144, 227, palette.grass);
    building(208, 61, 347, 252);
    tile(229, 80, 115, 69, palette.shade);
    tile(230, 199, 132, 91, palette.shade);
    tile(368, 195, 164, 94, palette.shade);
    for (let x = 248; x <= 321; x += 36) tile(x, 100, 22, 27, palette.furniture);
    road([[310, 170], [189, 170], [166, 228], [157, 274], [107, 306]]);
    tile(178, 157, 43, 29, palette.path, palette.wall);
    line([[179, 182], [156, 223], [147, 271]], palette.wall, 3);
    line([[195, 184], [174, 232], [166, 275]], palette.wall, 3);
    road([[310, 170], [387, 170], [387, 320], [316, 350]]);
    tile(282, 323, 69, 58, palette.path);
    for (let y = 333; y < 380; y += 9) line([[287, y], [346, y]], palette.wall, 2);
    stripe(411, 105, 114, 78);
    for (const [x, y, r] of [[436, 153, 15], [454, 144, 21], [480, 154, 18], [494, 136, 23], [518, 152, 12]]) circle(x, y, r, palette.shade);
    tile(423, 310, 132, 51, palette.shade);
    for (let x = 439; x <= 540; x += 22) line([[x, 316], [x - 12, 354]], palette.edge, 2);
    trees([[66, 94], [126, 97], [61, 235], [81, 254], [58, 350], [573, 283]]);
    if (step) tile(83, 155, 61, 42, palette.furniture);
  }

  function crowd(step) {
    tile(26, 70, 154, 283, palette.grass);
    building(170, 46, 352, 306);
    tile(194, 75, 308, 80, palette.shade);
    for (let y = 88; y <= 142; y += 18) {
      for (let x = 211; x <= 487; x += 18) tile(x, y, 11, 9, palette.furniture, null);
    }
    road([[487, 160], [400, 185], [295, 185], [236, 210], [166, 244], [110, 245], [64, 245]]);
    tile(153, 229, 47, 34, palette.path, palette.wall);
    road([[295, 185], [310, 351], [314, 398]]);
    tile(281, 340, 58, 24, palette.path, palette.wall);
    for (const [y, xs] of [[243, [327, 351]], [267, [276, 310, 341]], [290, [287, 312, 333, 357]], [313, [259, 281, 304, 328, 348]], [333, [275, 300, 322, 344]], [371, [287, 315, 338]]]) {
      xs.forEach(x => { circle(x, y, 8, palette.riskEdge); circle(x, y - 1, 5.5, palette.risk); });
    }
    trees([[60, 71], [51, 138], [126, 139], [57, 305], [117, 324], [562, 92], [549, 366]]);
    if (step) {
      tile(70, 90, 62, 35, palette.furniture);
      line([[278, 290], [288, 289], [292, 299]], palette.wall, 5);
    }
  }

  const scenes = { flood, quake, fire, crowd };
  window.drawEmergencyMap = (scene, step, origin, destination, result, route = []) => {
    if (!ctx) return;
    const dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : darkMode.matches;
    palette = dark ? {
      land:'#233a3d', grass:'#2e5050', edge:'#4b6961', leaf:'#547565', path:'#b2bdab', room:'#3b4b55',
      wall:'#79919c', furniture:'#556b74', shade:'#30424a', water:'#27566a', waterEdge:'#468596', risk:'#78593b', riskEdge:'#ecab68'
    } : {
      land:'#e6efe7', grass:'#bcd6be', edge:'#aac3b4', leaf:'#77a791', path:'#f8f2e5', room:'#f9f7f0',
      wall:'#789398', furniture:'#d3bca1', shade:'#d5e1dc', water:'#9dcbd6', waterEdge:'#68a6b9', risk:'#f2d5ab', riskEdge:'#b5773c'
    };
    ctx.fillStyle = palette.land;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let x = 12; x < 600; x += 24) for (let y = 12; y < 418; y += 24) circle(x, y, 1.1, palette.edge);
    scenes[scene](step);
    if (destination) {
      const points = [origin, ...route, destination];
      const outline = dark ? '#152638' : palette.path;
      if (result === 'incorrect') {
        const last = points.at(-2);
        points[points.length - 1] = last.map((value, i) => value + (destination[i] - value) * .55);
        const [x, y] = points.at(-1);
        line(points, outline, 10, [8, 8]);
        line(points, dark ? '#f0b376' : '#965015', 5.5, [8, 8]);
        line([[x - 5, y - 5], [x + 5, y + 5]], palette.riskEdge, 4);
        line([[x + 5, y - 5], [x - 5, y + 5]], palette.riskEdge, 4);
      } else {
        line(points, outline, 11);
        line(points, dark ? '#8ddeca' : '#226f60', 6);
      }
    }
    circle(...origin, 16, '#245ac7');
    circle(...origin, 13, '#f4f8ff');
    circle(...origin, 9, '#3975e6');
  };
})();
