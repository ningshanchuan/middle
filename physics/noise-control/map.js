export const mapWidth = 720;
export const mapHeight = 428;
export const roadY = 337;
export const wallY = 253;
export const wallHandleY = 385;
export const halfWall = 118;
const traffic = [{ x: 83, weight: .65 }, { x: 355, weight: 1 }, { x: 637, weight: .65 }];
export const stops = { library: [355, 161], east: [628, 174], curb: [357, 292] };
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);

function screenedDepth(sourceX, sourceY, x, y, center) {
  if (y >= wallY || sourceY <= wallY) return 0;
  const intersection = mix(sourceX, x, (sourceY - wallY) / (sourceY - y));
  return smooth(clamp((halfWall - Math.abs(intersection - center)) / 30, 0, 1));
}

export function readLevel(x, y, settings) {
  const center = settings.wall * mapWidth / 100;
  let intensity = 0;
  for (const source of traffic) {
    const distance = Math.max(10, Math.hypot(x - source.x, y - roadY) * .38);
    const shield = settings.enabled ? screenedDepth(source.x, roadY, x, y, center) : 0;
    const transmitted = 10 ** (-12 * shield / 10);
    intensity += source.weight * (10 / distance) ** 2 * transmitted;
  }
  return settings.traffic + 10 * Math.log10(intensity);
}

function rect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function dot(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fill();
}

function line(ctx, x, y, x2, y2, color, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function tree(ctx, x, y, size) {
  dot(ctx, x + 3, y + 5, size, '#0e2231');
  dot(ctx, x, y, size, '#264e52');
  dot(ctx, x - 2, y - 2, size * .69, '#3c6a66');
  dot(ctx, x - 3, y - 3, size * .25, '#6e9b83');
}

function building(ctx, x, y, w, h, library = false) {
  rect(ctx, x + 6, y + 9, w, h, 8, '#0b202f');
  rect(ctx, x, y, w, h, 8, library ? '#8b785c' : '#324c5d');
  rect(ctx, x + 3, y + 3, w - 6, h - 8, 5, library ? '#c3a477' : '#436171');
  rect(ctx, x + 8, y + 8, w - 16, h - 18, 3, library ? '#a58c67' : '#385568');
  for (let j = 0; j < (w - 17) / 15; j++) {
    const windowX = x + 8 + j * 15;
    const color = library ? '#ffe0a0' : (j % 3 === 0 ? '#b6a279' : '#78929d');
    rect(ctx, windowX, y + h - 8, 7, 4, 1, color);
  }
  if (library) {
    for (let j = 0; j < 3; j++) rect(ctx, x + 14, y + 13 + j * 11, w - 28, 3, 1, '#d3b586');
    for (let j = 0; j < 3; j++) rect(ctx, x + w * .30 - j * 2, y + h + j * 4, w * .40 + j * 4, 3, 0, '#c2a687');
  } else {
    rect(ctx, x + w * .23, y + h * .3, w * .36, h * .23, 2, '#587489');
  }
}

function drawDistrict(ctx) {
  const land = ctx.createLinearGradient(0, 0, 700, 385);
  land.addColorStop(0, '#172f46');
  land.addColorStop(.53, '#224755');
  land.addColorStop(1, '#1a3546');
  ctx.fillStyle = land;
  ctx.fillRect(0, 0, mapWidth, mapHeight);
  for (let x = 8; x < mapWidth; x += 17) {
    for (let y = 8; y < 292; y += 17) dot(ctx, x, y, .8, '#8dc5c622');
  }
  rect(ctx, 21, 26, 193, 200, 16, '#1a374a');
  rect(ctx, 240, 23, 218, 200, 16, '#2f5158');
  rect(ctx, 480, 25, 218, 201, 16, '#224951');
  rect(ctx, 484, 28, 211, 195, 14, '#315752');
  rect(ctx, 518, 57, 139, 105, 29, '#204c59');
  rect(ctx, 525, 65, 124, 88, 24, '#3c7884');
  rect(ctx, 532, 74, 107, 70, 22, '#2c6677');
  for (let i = 0; i < 5; i++) line(ctx, 550 + (i % 2) * 15, 83 + i * 11, 603 + (i % 2) * 13, 83 + i * 11, '#85c4bf4a');
  rect(ctx, 26, 174, 192, 10, 4, '#55727e');
  rect(ctx, 24, 103, 47, 64, 7, '#254658');
  building(ctx, 38, 42, 76, 49);
  building(ctx, 134, 46, 66, 69);
  building(ctx, 81, 104, 46, 53);
  building(ctx, 144, 133, 53, 30);
  rect(ctx, 270, 62, 166, 118, 12, '#5f7064');
  rect(ctx, 275, 67, 156, 109, 10, '#7d8070');
  building(ctx, 283, 76, 141, 67, true);
  rect(ctx, 345, 161, 19, 72, 4, '#828779');
  rect(ctx, 577, 157, 17, 75, 3, '#6b8275');
  rect(ctx, 0, 225, 720, 16, 0, '#739087');
  rect(ctx, 0, 237, 720, 15, 0, '#29434a');
  for (const [x, y, size] of [[43,119,9],[51,145,12],[52,202,12],[91,205,9],[129,196,6],[177,207,11],[204,193,7],[254,53,8],[249,203,11],[288,202,10],[413,202,11],[454,168,9],[442,206,8],[500,42,10],[508,129,10],[503,181,11],[530,189,13],[554,174,9],[649,200,11],[679,178,11],[680,53,12]]) {
    tree(ctx, x, y, size);
  }
  rect(ctx, 0, 275, 720, 21, 0, '#68777d');
  rect(ctx, 0, 281, 720, 2, 0, '#9daba7');
  rect(ctx, 0, 296, 720, 87, 0, '#171f2f');
  rect(ctx, 0, 300, 720, 77, 0, '#243141');
  rect(ctx, 0, 378, 720, 6, 0, '#6c7780');
  for (let x = -8; x < 720; x += 42) {
    line(ctx, x, 337, x + 22, 337, '#e8c790', 2);
    line(ctx, x, 308, x + 16, 308, '#566374', 1);
    line(ctx, x, 368, x + 16, 368, '#566374', 1);
  }
  for (let x = 42; x < 720; x += 106) {
    const glow = ctx.createRadialGradient(x, 284, 0, x, 284, 33);
    glow.addColorStop(0, '#ffcc8e83');
    glow.addColorStop(1, '#ffcc8e00');
    dot(ctx, x, 284, 33, glow);
    dot(ctx, x, 284, 3, '#ffe2a1');
  }
  for (let x = 25; x < 720; x += 85) building(ctx, x, 401, 58, 46);
}

function drawCar(ctx, x, y, direction, color) {
  const head = x + 19 * direction;
  const beam = ctx.createLinearGradient(head, y, head + 51 * direction, y);
  beam.addColorStop(0, '#ffd69b61');
  beam.addColorStop(1, '#ffd69b00');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(head, y - 7);
  ctx.lineTo(head + 51 * direction, y - 17);
  ctx.lineTo(head + 51 * direction, y + 17);
  ctx.lineTo(head, y + 7);
  ctx.fill();
  rect(ctx, x - 17, y - 5, 38, 17, 4, '#0e1a2c');
  rect(ctx, x - 19, y - 8, 38, 16, 5, color);
  rect(ctx, x - 8, y - 6, 17, 12, 3, '#273e50');
  line(ctx, x - 4, y - 5, x - 4, y + 5, '#617b89', 1.6);
  for (const side of [-1, 1]) {
    dot(ctx, head, y + side * 4, 2, '#fff3bc');
    dot(ctx, x - 19 * direction, y + side * 4, 1.8, '#ff9477');
  }
}

const ringSteps = 84;
const ringPoints = Array.from({ length: ringSteps + 1 }, (_, i) => {
  const angle = i * 2 * Math.PI / ringSteps;
  return [Math.cos(angle), Math.sin(angle)];
});
const ringColors = Array.from({ length: 8 }, (_, i) => `rgba(255,217,168,${i / 10})`);

function ring(ctx, x, y, radius, strength, settings, center) {
  let last = -1;
  for (const [cos, sin] of ringPoints) {
    const px = x + radius * cos, py = y + radius * sin;
    const shadow = settings.enabled ? screenedDepth(x, y, px, py, center) : 0;
    const color = Math.round(7 * strength * (1 - .77 * shadow));
    if (color !== last) {
      if (last > 0) ctx.stroke();
      ctx.beginPath();
      ctx.strokeStyle = ringColors[color];
      ctx.moveTo(px, py);
      last = color;
    } else {
      ctx.lineTo(px, py);
    }
  }
  if (last > 0) ctx.stroke();
}

const heatStops = [[45, 59, 123, 168, .22], [58, 81, 155, 177, .27], [70, 152, 192, 146, .34], [80, 239, 166, 104, .52], [94, 245, 117, 103, .76]];
function heatColor(level, pixels, index) {
  const value = clamp(level, heatStops[0][0], heatStops.at(-1)[0]);
  const upper = heatStops.findIndex((stop, i) => i > 0 && value <= stop[0]);
  const lower = heatStops[upper - 1], higher = heatStops[upper];
  const t = (value - lower[0]) / (higher[0] - lower[0]);
  for (let ch = 0; ch < 4; ch++) pixels[index + ch] = mix(lower[ch + 1], higher[ch + 1], t) * (ch === 3 ? 255 : 1);
}

export function createMap(canvas) {
  const ctx = canvas.getContext('2d');
  const district = document.createElement('canvas');
  district.width = mapWidth * 2;
  district.height = mapHeight * 2;
  const base = district.getContext('2d');
  base.scale(2, 2);
  drawDistrict(base);

  const heat = document.createElement('canvas');
  heat.width = 144;
  heat.height = 86;
  const heatCtx = heat.getContext('2d');
  const grid = heatCtx.createImageData(heat.width, heat.height);
  let heatKey;
  function drawHeat(settings) {
    const key = [settings.traffic, settings.enabled, settings.wall].join('/');
    if (heatKey !== key) {
      heatKey = key;
      for (let y = 0; y < heat.height; y++) {
        for (let x = 0; x < heat.width; x++) {
          const level = readLevel((x + .5) * mapWidth / heat.width, (y + .5) * mapHeight / heat.height, settings);
          heatColor(level, grid.data, 4 * (y * heat.width + x));
        }
      }
      heatCtx.putImageData(grid, 0, 0);
    }
    ctx.drawImage(heat, 0, 0, mapWidth, mapHeight);
  }

  return function render(settings, time) {
    ctx.setTransform(canvas.width / mapWidth, 0, 0, canvas.height / mapHeight, 0, 0);
    ctx.drawImage(district, 0, 0, mapWidth, mapHeight);
    drawHeat(settings);
    const center = settings.wall * mapWidth / 100;
    const colorGain = .35 + .65 * (settings.traffic - 70) / 26;
    ctx.lineWidth = 1.45;
    for (let i = 0; i < traffic.length; i++) {
      const source = traffic[i];
      for (let k = 0; k < 4; k++) {
        const cycle = (time * .27 + i * .12 + k / 4) % 1;
        const brightness = colorGain * .88 * (1 - cycle) * clamp(cycle * 30, 0, 1);
        ring(ctx, source.x, roadY, 10 + cycle * 336, brightness, settings, center);
      }
    }
    for (let i = -2; i <= 2; i++) tree(ctx, settings.trees * mapWidth / 100 + i * 16, 267 - (i % 2) * 2, 8);
    if (settings.enabled) {
      const left = center - halfWall;
      ctx.setLineDash([5, 6]);
      line(ctx, center, wallY + 6, center, wallHandleY, '#ffe0a5bf', 2);
      ctx.setLineDash([]);
      rect(ctx, left + 3, wallY + 4, 2 * halfWall, 9, 5, '#0e2338');
      rect(ctx, left, wallY - 4, 2 * halfWall, 9, 4, '#e9ba86');
      line(ctx, left + 5, wallY - 4, left + 2 * halfWall - 5, wallY - 4, '#ffe8ad', 1.5);
      for (let i = 7; i < 2 * halfWall; i += 17) line(ctx, left + i, wallY - 4, left + i, wallY + 5, '#795d50', 1.2);
    }
    for (const [x, y] of Object.values(stops)) {
      dot(ctx, x, y, 8, '#102b3c');
      dot(ctx, x, y, 5, '#9affdf');
    }
    for (let i = 0; i < 5; i++) {
      const direction = i % 2 ? -1 : 1;
      const position = ((i * 161 + time * (50 + i * 4)) % 830) - 54;
      drawCar(ctx, direction === 1 ? position : mapWidth - position, direction === 1 ? 321 : 354,
        direction, ['#e4b379', '#b0d4c4', '#97b7d2', '#dc9079', '#bdb9d5'][i]);
    }
  };
}
