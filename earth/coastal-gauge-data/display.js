const coastDisplay = (() => {
  function surface(canvas) {
    const ctx = canvas.getContext('2d');
    return () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const pixels = [Math.round(width * scale), Math.round(height * scale)];
      if (canvas.width !== pixels[0] || canvas.height !== pixels[1]) {
        [canvas.width, canvas.height] = pixels;
      }
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, width, height);
      return {ctx, width, height};
    };
  }

  function area(ctx, points, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    points.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath();
    ctx.fill();
  }

  function line(ctx, points, color, width, dash = []) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.beginPath();
    points.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function box(ctx, x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  function circle(ctx, x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function gradient(ctx, bottom, colors) {
    const gradient = ctx.createLinearGradient(0, 0, 0, bottom);
    colors.forEach(([stop, color]) => gradient.addColorStop(stop, color));
    return gradient;
  }

  function sky(ctx, harbor) {
    box(ctx, 0, 0, 500, 260, gradient(ctx, 260, [[0, '#234459'], [.53, '#587286'], [1, '#d9a881']]));
    const glow = ctx.createRadialGradient(357, 126, 5, 357, 126, 160);
    glow.addColorStop(0, '#ffcc9c90');
    glow.addColorStop(1, '#ffcc9c00');
    box(ctx, 0, 0, 500, 260, glow);
    for (let i = 0; i < 9; i++) {
      const y = 55 + i * 8.2;
      const x = (i * 93) % 490;
      ctx.fillStyle = i % 2 ? '#cbd2d536' : '#253e574e';
      ctx.beginPath();
      ctx.ellipse(x, y, 72 + i * 12, 3 + (i % 3) * 2.4, -.047, 0, Math.PI * 2);
      ctx.fill();
    }
    area(ctx, [[0, 129], [41, 118], [72, 121], [113, 114], [155, 124], [230, 132],
      [280, 130], [341, 126], [390, 116], [452, 122], [500, 113], [500, 260], [0, 260]], '#344f61');
    if (harbor) {
      for (let i = 0; i < 18; i++) {
        const x = 4 + i * 13;
        const h = 5 + (i * 23) % 21;
        box(ctx, x, 130 - h, 11, h + 9, i % 2 ? '#344b59' : '#3b5764');
        if (i % 4 === 0) area(ctx, [[x, 130 - h], [x + 6, 124 - h], [x + 11, 130 - h]], '#425461');
        if (i % 3 === 0) box(ctx, x + 4, 133 - h, 2, 2, '#f7be88');
      }
      line(ctx, [[0, 145], [77, 132], [141, 131], [196, 139], [246, 144]], '#bdd2cb', 2);
      for (const x of [78, 142]) {
        line(ctx, [[x - 3, 152], [x, 110], [x + 3, 152]], '#3b5261', 2.5);
        for (const span of [-30, -16, 15, 29]) line(ctx, [[x, 111], [x + span, 134]], '#b4c9c8a0', .8);
      }
    } else {
      area(ctx, [[0, 140], [37, 130], [74, 133], [103, 129], [130, 136], [205, 141], [0, 164]], '#446a65');
      for (let i = 0; i < 36; i++) {
        const x = i * 4.5;
        const y = 140 - 7 * Math.sin(i * .1);
        line(ctx, [[x, y], [x + 1 + (i % 3), y - 4 - i % 5]], '#74928b', 1);
      }
      area(ctx, [[102, 135], [105, 107], [117, 107], [121, 139]], '#e5d6bd');
      box(ctx, 106, 101, 10, 8, '#273b4f');
      area(ctx, [[103, 101], [111, 95], [119, 101]], '#273b4f');
      box(ctx, 109, 103, 4, 3, '#ffdc97');
    }
    box(ctx, 0, 142, 500, 118, gradient(ctx, 260, [[0, '#1b5365'], [.55, '#346777'], [1, '#1c354d']]));
  }

  function pier(ctx, harbor) {
    const deck = harbor ? 119 : 127;
    area(ctx, [[350, deck], [500, deck - 14], [500, deck + 2], [350, deck + 10]], '#1b2d40');
    line(ctx, [[350, deck], [500, deck - 14]], '#93a6a2', 2.5);
    for (const x of [362, 419, 472]) {
      const y = deck - (x - 350) * .095;
      box(ctx, x, y, 10, 100, '#273c48');
      box(ctx, x + 1, y + 8, 2, 91, '#73908a85');
      line(ctx, [[x, y], [x, y - 12]], '#c1ccbf', 1.5);
    }
    line(ctx, [[352, deck - 11], [500, deck - 24]], '#879d9b', 1.4);
    area(ctx, [[403, deck - 4], [403, deck - 29], [438, deck - 33], [438, deck - 7]], '#bac5be');
    area(ctx, [[397, deck - 27], [412, deck - 42], [437, deck - 43], [446, deck - 32]], '#283f52');
    box(ctx, 412, deck - 25, 9, 9, '#ffd592');
    box(ctx, 426, deck - 24, 7, 13, '#56757c');
    line(ctx, [[350, deck + 4], [330, deck + 5], [330, 232]], '#314b59', 4);
    box(ctx, 325, deck + 2, 10, 7, '#b4d1ce');
  }

  function shoreline(canvas, harbor) {
    const begin = surface(canvas);
    const background = document.createElement('canvas');
    background.width = 1000;
    background.height = 520;
    const backdrop = background.getContext('2d');
    backdrop.scale(2, 2);
    sky(backdrop, harbor);
    pier(backdrop, harbor);

    return (observed, predicted, offset, phase) => {
      const {ctx, width, height} = begin();
      ctx.scale(width / 500, height / 260);
      ctx.drawImage(background, 0, 0, 500, 260);
      const heightOf = value => 193 - value * .030;
      const obs = heightOf(observed);
      const pred = heightOf(predicted);
      const zero = heightOf(offset);
      const waves = Array.from({length:51}, (_, i) => {
        const x = i * 10;
        return [x, obs + Math.sin(i * .32 + phase) * 2 + Math.sin(i * .81 - phase) * 1.1];
      });
      area(ctx, [...waves, [500, 260], [0, 260]],
        gradient(ctx, 260, [[0, '#25bdbdae'], [.48, '#117c8dcc'], [1, '#103749f0']]));
      box(ctx, 281, Math.min(obs, pred), 28, Math.abs(obs - pred), '#8be0d333');
      line(ctx, [[0, zero], [500, zero]], '#e8f8fc9e', 1.2, [2, 6]);
      for (let i = 0; i < 15; i++) {
        const x = ((i * 137) + Math.sin(phase + i) * 5) % 500;
        const y = obs + 10 + (i * 17) % Math.max(20, 249 - obs);
        line(ctx, [[x, y], [x + 11, y - .5], [x + 33 + i % 5, y]], '#a6ece942', 1.2);
      }
      line(ctx, [[6, pred], [494, pred]], '#ffe0a7', 2.4, [9, 6]);
      line(ctx, waves, '#a6fff0', 2.7);
      line(ctx, [[306, obs], [296, obs], [296, pred], [306, pred]], '#f6ffed', 2);
      line(ctx, [[331, 105], [331, 239]], '#cce4d9', 2);
      for (let y = 113; y < 239; y += 8) line(ctx, [[331, y], [y % 16 === 1 ? 341 : 337, y]], '#cce4d9', 1.6);
      circle(ctx, 331, obs, 4.3, '#beffee');
    };
  }

  const plotStart = 43;
  const plotEnd = 12;
  const ticks = {
    water: ['−2', '−1', '0', '1', '2', '3'],
    wind: ['0', '10', '20', '30'],
    pressure: ['970', '990', '1010']
  };
  function position(fraction, width) {
    return plotStart + fraction * (width - plotStart - plotEnd);
  }

  function plotFrame(ctx, width, height, ticks, low, high, ink, grid) {
    const y = value => 11 + (high - value) / (high - low) * (height - 24);
    ctx.fillStyle = ink;
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ticks.forEach(([value, label]) => {
      line(ctx, [[plotStart, y(value)], [width - plotEnd, y(value)]], grid, 1);
      ctx.fillText(label, plotStart - 6, y(value));
    });
    return y;
  }

  function trace(ctx, records, col, width, y, color, dashed = false) {
    let segment = [];
    records.forEach((row, i) => {
      if (row[col] == null) {
        if (segment.length > 1) line(ctx, segment, color, 2, dashed ? [7, 5] : []);
        if (segment.length === 1) circle(ctx, ...segment[0], 1.8, color);
        segment = [];
        return;
      }
      segment.push([position(i / (records.length - 1), width), y(row[col])]);
    });
    if (segment.length > 1) line(ctx, segment, color, 2, dashed ? [7, 5] : []);
    if (segment.length === 1) circle(ctx, ...segment[0], 1.8, color);
  }

  function plots(canvas, records, weather = false) {
    const begin = surface(canvas);
    const plot = (index, offset, channel = 2) => {
      const {ctx, width, height} = begin();
      const palette = getComputedStyle(canvas);
      const ink = palette.getPropertyValue('--ink-2').trim();
      const grid = palette.getPropertyValue('--line').trim();
      const sea = palette.getPropertyValue('--sea-ink').trim();
      const sun = palette.getPropertyValue('--sun-ink').trim();
      const x = position(index / (records.length - 1), width);
      if (weather) {
        const pressure = channel === 4;
        const labels = pressure ? ticks.pressure : ticks.wind;
        const y = plotFrame(ctx, width, height, labels.map(label => [Number(label) * 10, label]),
          pressure ? 9600 : 0, pressure ? 10200 : 320, ink, grid);
        trace(ctx, records, channel, width, y, sea);
        line(ctx, [[x, 7], [x, height - 7]], ink, 1, [3, 3]);
        if (records[index][channel] != null) circle(ctx, x, y(records[index][channel]), 4.5, sea);
        return;
      }
      const waterTicks = ticks.water.map((label, i) => [(i - 2) * 1000, label]);
      const y = plotFrame(ctx, width, height, waterTicks, -2200, 3520, ink, grid);
      const shifted = value => y(value - offset);
      line(ctx, [[plotStart, y(0)], [width - plotEnd, y(0)]], ink, 1, [2, 4]);
      trace(ctx, records, 0, width, shifted, sea);
      trace(ctx, records, 1, width, shifted, sun, true);
      line(ctx, [[x, 7], [x, height - 7]], ink, 1, [3, 3]);
      const obs = shifted(records[index][0]);
      const pred = shifted(records[index][1]);
      box(ctx, x - 5, Math.min(obs, pred), 10, Math.abs(obs - pred), '#22a5aa65');
      line(ctx, [[x, obs], [x, pred]], sea, 2);
      circle(ctx, x, obs, 4.5, sea);
      box(ctx, x - 3.6, pred - 3.6, 7.2, 7.2, sun);
    };
    return plot;
  }

  return {shoreline, plots, plotStart, plotEnd, ticks};
})();
