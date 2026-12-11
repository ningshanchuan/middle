/* The same painted scene is sampled upright and through the pinhole. */
window.paintPinholeStreet = (() => {
  const width = 720;
  const height = 440;
  const backdrop = document.createElement('canvas');
  backdrop.width = width;
  backdrop.height = height;
  const view = backdrop.getContext('2d');

  function polygon(ctx, color, points) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fill();
  }

  function disk(ctx, color, x, y, radius) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  const sky = view.createLinearGradient(0, 0, 0, 317);
  sky.addColorStop(0, '#234655');
  sky.addColorStop(.52, '#627e7a');
  sky.addColorStop(1, '#eda77e');
  view.fillStyle = sky;
  view.fillRect(0, 0, width, height);

  const moon = view.createRadialGradient(507, 88, 8, 507, 88, 77);
  moon.addColorStop(0, '#ffe1ae68');
  moon.addColorStop(1, '#ffe1ae00');
  disk(view, moon, 507, 88, 77);
  disk(view, '#ffe1ab', 507, 88, 34);
  disk(view, '#edc59455', 495, 76, 8);
  disk(view, '#edc59455', 521, 96, 11);
  for (const [x, y, r] of [[48, 48, 1.7], [103, 89, 1.3], [170, 61, 1.2], [219, 37, 2], [292, 94, 1.5], [345, 64, 1.1], [402, 110, 1.4], [581, 42, 1.6], [649, 94, 1.2], [682, 65, 2]]) disk(view, '#ffebca9c', x, y, r);
  for (const [x, y, w] of [[52, 122, 117], [294, 134, 117], [448, 143, 194], [586, 109, 98]]) {
    polygon(view, '#ecb3a044', [[x, y], [x + w * .21, y - 5], [x + w * .78, y - 3], [x + w, y + 3], [x + w * .27, y + 4]]);
  }
  polygon(view, '#668586', [[0, 225], [80, 204], [175, 149], [235, 193], [264, 179], [365, 225], [465, 171], [540, 214], [604, 161], [720, 206], [720, 328], [0, 328]]);
  polygon(view, '#445f65', [[0, 244], [109, 218], [181, 232], [272, 208], [345, 230], [420, 218], [510, 239], [570, 217], [637, 229], [720, 200], [720, 338], [0, 338]]);

  function house(x, y, w, walls, roof, rows, columns) {
    view.fillStyle = walls;
    view.fillRect(x, y, w, 327 - y);
    polygon(view, '#203b4464', [[x + w * .8, y], [x + w, y], [x + w, 327], [x + w * .8, 327]]);
    polygon(view, roof, [[x - 6, y + 4], [x + w * .46, y - 28], [x + w + 7, y + 4]]);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const windowX = x + (col + 1) * w / (columns + 1) - 5;
        const windowY = y + 15 + row * 23;
        view.fillStyle = (row + col + x) % 4 ? '#f4b67d' : '#29454a';
        view.fillRect(windowX, windowY, 10, 13);
        view.fillStyle = '#4c4542';
        view.fillRect(windowX + 4, windowY, 1.4, 13);
        view.fillRect(windowX, windowY + 6, 10, 1.4);
        view.fillStyle = '#e8c6a484';
        view.fillRect(windowX - 2, windowY + 13, 14, 2);
      }
    }
    view.fillStyle = '#2b4145';
    view.fillRect(x + w * .44, 305, 11, 22);
  }

  house(5, 245, 62, '#7e8280', '#434e54', 2, 2);
  house(62, 217, 67, '#aa7568', '#664855', 3, 2);
  house(125, 249, 63, '#798b7e', '#436364', 2, 2);
  house(187, 232, 74, '#bd8c71', '#714d54', 2, 3);
  house(257, 251, 54, '#83968a', '#405965', 2, 2);
  house(309, 213, 55, '#918f79', '#364f5a', 3, 2);
  house(366, 246, 65, '#9e7769', '#635259', 2, 2);
  house(520, 246, 70, '#7e9284', '#3f5e68', 2, 3);
  house(585, 215, 69, '#bc846c', '#6c5157', 3, 2);
  house(651, 248, 78, '#927e70', '#664851', 2, 3);

  view.fillStyle = '#784b53';
  view.fillRect(444, 191, 54, 136);
  view.fillStyle = '#a86f61';
  view.fillRect(440, 190, 38, 137);
  polygon(view, '#2c5159', [[436, 191], [470, 145], [503, 191]]);
  view.fillStyle = '#874d52';
  view.fillRect(444, 190, 54, 5);
  disk(view, '#513f49', 468, 217, 15);
  disk(view, '#efd3a4', 468, 217, 11);
  view.strokeStyle = '#513f49';
  view.lineWidth = 1.7;
  view.beginPath();
  view.moveTo(468, 210); view.lineTo(468, 217); view.lineTo(474, 220);
  view.stroke();
  for (const y of [243, 268, 293]) {
    view.fillStyle = '#eeab74';
    view.fillRect(462, y, 12, 12);
    view.fillStyle = '#5f484c';
    view.fillRect(467, y, 2, 12);
  }

  const street = view.createLinearGradient(0, 325, 0, 440);
  street.addColorStop(0, '#576b66');
  street.addColorStop(.42, '#344b4e');
  street.addColorStop(1, '#1e343c');
  view.fillStyle = street;
  view.fillRect(0, 326, width, 114);
  for (const y of [328, 334, 368, 387, 410]) {
    view.fillStyle = y === 334 ? '#c19472' : '#96a39180';
    view.fillRect(0, y, width, y === 368 || y === 387 ? 3 : 1);
  }
  for (let x = 0; x < width; x += 25) {
    view.fillStyle = '#d0af8c35';
    view.fillRect(x, 390, 2, 7);
    view.fillRect(x + 7, 421, 18, 1);
  }
  for (const [x, y] of [[64, 314], [177, 328], [385, 311], [564, 325], [681, 315]]) {
    view.fillStyle = '#283a43';
    view.fillRect(x, y - 27, 3, 38);
    const halo = view.createRadialGradient(x + 1, y - 28, 1, x + 1, y - 28, 25);
    halo.addColorStop(0, '#ffd19eb0');
    halo.addColorStop(1, '#ffd19e00');
    disk(view, halo, x + 1, y - 28, 25);
    disk(view, '#ffd59e', x + 1, y - 28, 3.3);
  }
  for (const x of [28, 198, 511, 695]) {
    view.fillStyle = '#263e3e';
    view.fillRect(x - 2, 325, 4, 22);
    for (const [dx, dy, r] of [[-7, -4, 12], [7, -5, 10], [1, -15, 15]]) disk(view, '#315454', x + dx, 324 + dy, r);
    disk(view, '#4b6f63', x - 3, 307, 9);
  }

  // Prepaint the tram along with the backdrop so scrolling and resizing stay cheap.
  const tram = document.createElement('canvas');
  tram.width = 155;
  tram.height = 86;
  const t = tram.getContext('2d');
  t.fillStyle = '#182b35';
  t.beginPath(); t.ellipse(71, 78, 70, 5, 0, 0, Math.PI * 2); t.fill();
  for (const x of [28, 109]) {
    disk(t, '#172c35', x, 72, 9);
    disk(t, '#b48b72', x, 73, 4);
  }
  t.fillStyle = '#a75247';
  t.beginPath(); t.roundRect(5, 22, 134, 51, 9); t.fill();
  t.fillStyle = '#f3c18e'; t.fillRect(5, 49, 134, 5);
  t.fillStyle = '#253a44';
  t.beginPath(); t.roundRect(2, 17, 139, 9, 5); t.fill();
  for (const x of [12, 38, 64, 90, 116]) {
    t.fillStyle = '#f8d995'; t.fillRect(x, 30, 18, 15);
    t.fillStyle = '#835d58'; t.fillRect(x + 8, 30, 2, 15);
  }
  t.fillStyle = '#efaa82'; t.fillRect(12, 59, 22, 2); t.fillRect(96, 59, 14, 2);
  const lamp = t.createRadialGradient(136, 59, 1, 136, 59, 16);
  lamp.addColorStop(0, '#ffe3accc'); lamp.addColorStop(1, '#ffe3ac00');
  disk(t, lamp, 136, 59, 16);
  disk(t, '#fff2c0', 136, 59, 3);
  t.strokeStyle = '#233541'; t.lineWidth = 2;
  t.beginPath(); t.moveTo(57, 17); t.lineTo(75, 2); t.lineTo(88, 17); t.stroke();

  return (ctx, time) => {
    ctx.drawImage(backdrop, -width / 2, -height / 2);
    const x = ((time * 47 + 326) % 885) - 155;
    ctx.drawImage(tram, x - width / 2, 305 - height / 2);
  };
})();
