export const palettes = {
  tide: [[8, 20, 29], [28, 87, 103], [55, 154, 144], [143, 218, 183], [255, 216, 154], [255, 244, 212]],
  ember: [[15, 18, 35], [79, 51, 86], [158, 66, 99], [226, 116, 112], [255, 174, 117], [255, 229, 185]],
  iris: [[13, 18, 36], [48, 54, 113], [93, 103, 184], [147, 150, 233], [196, 199, 252], [241, 233, 255]]
};

export function isInMainBulbs(x, y) {
  const p = x - .25, q = p * p + y * y;
  return q * (q + p) < .25 * y * y || (x + 1) ** 2 + y * y < .0625;
}

export function orbit(c, limit) {
  const points = [[0, 0]];
  let x = 0, y = 0;
  for (let step = 1; step <= limit; step++) {
    [x, y] = [x * x - y * y + c.x, 2 * x * y + c.y];
    points.push([x, y]);
    if (x * x + y * y > 4) return { points, escaped: step };
  }
  return { points, escaped: 0 };
}

export function cpuImage({ width, height, view, julia, iterations, palette, colorScale = 1 }) {
  const image = new Uint8ClampedArray(width * height * 4);
  const colors = palettes[palette];
  const unit = view.span / height;
  for (let row = 0, i = 0; row < height; row++) {
    const py = view.y + (.5 * height - row - .5) * unit;
    for (let col = 0; col < width; col++, i += 4) {
      const px = view.x + (col + .5 - .5 * width) * unit;
      const cx = julia ? julia.x : px, cy = julia ? julia.y : py;
      let x = julia ? px : 0, y = julia ? py : 0;
      let n = 0, mag2 = x * x + y * y;
      if (!julia && isInMainBulbs(cx, cy)) n = iterations;
      else for (; n < iterations && mag2 <= 256; n++) {
        const y2 = 2 * x * y + cy;
        x = x * x - y * y + cx;
        y = y2;
        mag2 = x * x + y * y;
      }
      image[i + 3] = 255;
      if (mag2 <= 256) { image[i] = 6; image[i + 1] = 13; image[i + 2] = 24; continue; }
      const smooth = Math.max(0, n + 1 - Math.log2(.5 * Math.log(mag2)));
      const raw = Math.log2(1 + smooth * .72 * colorScale);
      const band = .5 - .5 * Math.cos(raw * 6.9);
      const t = Math.max(0, Math.min(4.999, 4.8 * (1 - Math.exp(-raw * .27)) - .34 * band));
      const stop = Math.floor(t), mix = t - stop;
      const brightness = 1 + .10 * (1 - band) ** 8;
      for (let j = 0; j < 3; j++) image[i + j] = (colors[stop][j] * (1 - mix) + colors[stop + 1][j] * mix) * brightness;
    }
  }
  return image;
}
