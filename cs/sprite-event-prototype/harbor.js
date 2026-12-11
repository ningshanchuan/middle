/* The illustration reads the simulation. Drawing never changes the boat's state. */
class HarborStage {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.scene = { position: .16, buoy: .65, time: 0, pulse: 0, lit: false, moving: false };
    new ResizeObserver(() => this.resize()).observe(canvas);
    this.resize();
  }

  resize() {
    const { width, height } = this.canvas.getBoundingClientRect();
    if (!width || !height) return;
    this.width = width;
    this.height = height;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(width * scale);
    this.canvas.height = Math.round(height * scale);
    this.paint(this.scene);
  }

  shape(points, color) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  ellipse(x, y, rx, ry, color) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  sky(w, h, horizon) {
    const ctx = this.ctx;
    const sky = ctx.createLinearGradient(0, 0, 0, horizon + 5);
    sky.addColorStop(0, '#172c4a');
    sky.addColorStop(.53, '#535476');
    sky.addColorStop(1, '#d98d7b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizon + 5);

    const sunX = w * .72, sunY = h * .26, sunR = h * .084;
    const haze = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunR * 3.6);
    haze.addColorStop(0, '#ffd9a899');
    haze.addColorStop(1, '#ffd9a800');
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, w, horizon);
    this.ellipse(sunX, sunY, sunR, sunR, '#ffd9ab');

    for (let i = 0; i < 17; i++) {
      const x = ((i * .379 + .12) % 1) * w;
      const y = (.05 + (i * .017) % .17) * h;
      if (Math.hypot(x - sunX, y - sunY) > sunR * 1.3) {
        this.ellipse(x, y, i % 4 === 0 ? 1.3 : .65, .8, '#ffe3cb85');
      }
    }

    this.shape([[0,h*.27],[w*.11,h*.23],[w*.24,h*.31],[w*.30,h*.29],[w*.47,h*.41],
      [w*.62,h*.37],[w*.75,h*.42],[w*.9,h*.30],[w,h*.33],[w,horizon+4],[0,horizon+4]], '#444b66');
    this.shape([[0,h*.32],[w*.13,h*.36],[w*.22,h*.34],[w*.39,h*.43],[w*.57,horizon],
      [w*.78,h*.42],[w*.93,h*.38],[w,h*.41],[w,horizon+3],[0,horizon+3]], '#293b53');

    for (let i = 0; i < 7; i++) {
      const x = w * (.095 + i * .02), y = horizon - (i % 3 + 2) * h * .012;
      const width = Math.max(4, w * .015);
      this.shape([[x,y],[x+width*.52,y-4],[x+width,y],[x+width,horizon],[x,horizon]], '#1c2b43');
      ctx.fillStyle = i % 3 ? '#e6ad79' : '#f7d9a8';
      ctx.fillRect(x + width * .32, y + 3, 1.6, 2.5);
    }
  }

  water(w, h, horizon, time) {
    const ctx = this.ctx;
    const gradient = ctx.createLinearGradient(0, horizon, 0, h);
    gradient.addColorStop(0, '#476b7e');
    gradient.addColorStop(.37, '#235164');
    gradient.addColorStop(1, '#0b293c');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, horizon, w, h - horizon);
    ctx.lineCap = 'round';
    for (let i = 0; i < 63; i++) {
      const d = (i + 1) / 64;
      const x = (((i * .38197) % 1) * 1.18 - .09) * w;
      const y = horizon + (h - horizon) * d ** 1.45;
      const stretch = (6 + d * 24) * (1 + i % 5 * .42);
      const shift = Math.sin(time * 1.6 + i * 1.7) * (2 + d * 3);
      const warm = Math.abs(x / w - .72) < .07 + d * .13;
      ctx.strokeStyle = warm ? `rgba(255,183,125,${.33 - d * .23})` : `rgba(139,219,213,${.11 + (i % 4) * .026})`;
      ctx.lineWidth = .65 + d * 1.15;
      ctx.beginPath();
      ctx.moveTo(x + shift, y);
      ctx.bezierCurveTo(x + stretch * .24, y - d * 1.2, x + stretch * .7, y + d, x + stretch, y);
      ctx.stroke();
    }
  }

  buoy(x, y, scale, lit, pulse) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    this.ellipse(0, 14, 29, 5, '#0e2839a6');
    if (lit) {
      const glow = ctx.createRadialGradient(0, -17, 4, 0, -17, 71);
      glow.addColorStop(0, '#ffdc8dc4');
      glow.addColorStop(.35, '#ffc4773e');
      glow.addColorStop(1, '#ffd49400');
      this.ellipse(0, -17, 71, 71, glow);
      for (let i = 0; i < 3; i++) {
        const spread = Math.min(1, pulse * .77 + i * .20);
        const radius = 26 + spread * 71;
        ctx.beginPath();
        ctx.ellipse(0, 12, radius, radius * .27, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,202,130,${.56 - spread * .45})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      for (let i = 0; i < 9; i++) {
        const angle = Math.PI * (1 + i / 8);
        const distance = 17 + (i % 3) * 9 + Math.min(pulse, 1) * 35;
        const dx = Math.cos(angle) * distance;
        const dy = -17 + Math.sin(angle) * distance * .78;
        const r = 2 + i % 3;
        this.shape([[dx-r,dy],[dx,dy-r*1.3],[dx+r,dy],[dx,dy+r*1.3]], i % 2 ? '#ffd18c' : '#ffedb8');
      }
    }
    this.shape([[-19,4],[-13,-3],[12,-3],[20,4],[13,13],[-12,13]], '#d76a4e');
    this.shape([[-19,4],[20,4],[13,9],[-13,9]], '#ffad76');
    this.shape([[-10,3],[-7,-17],[7,-17],[11,3]], '#954a43');
    this.shape([[-8,-8],[8,-8],[10,-1],[-10,-1]], '#f8c68d');
    this.shape([[-9,-17],[-9,-27],[9,-27],[9,-17]], lit ? '#fff1ad' : '#927c77');
    this.shape([[-12,-27],[0,-34],[12,-27]], '#793e3c');
    ctx.restore();
  }

  boat(x, y, scale, time, moving, lit) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    this.ellipse(0, 16, 41, 6, '#0b293ab0');
    if (moving) {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-27, 10 + i * 3);
        ctx.quadraticCurveTo(-46, 23 + i * 4, -65 - i * 11, 14 + i * 9);
        ctx.strokeStyle = `rgba(184,235,222,${.57 - i * .12})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }
    ctx.rotate(moving ? Math.sin(time * 6) * .044 : 0);
    this.shape([[-34,-2],[-16,-3],[-1,-30],[24,-7],[39,-10],[21,15],[-20,15]], '#d89a72');
    this.shape([[-16,-3],[-1,-30],[2,2]], '#fff2d9');
    this.shape([[-1,-30],[24,-7],[2,2]], lit ? '#ffe7ac' : '#ead8c0');
    this.shape([[-34,-2],[2,2],[39,-10],[21,9],[-20,9]], lit ? '#fff4cb' : '#f8dfba');
    this.shape([[-20,9],[21,9],[21,15],[-20,15]], '#d0926f');
    ctx.restore();
  }

  paint(scene) {
    this.scene = scene;
    const { ctx, width: w, height: h } = this;
    if (!ctx || !w || !h) return;
    ctx.setTransform(this.canvas.width / w, 0, 0, this.canvas.height / h, 0, 0);
    const horizon = h * .47;
    const scale = Math.min(1.38, Math.max(.79, w / 490));
    this.sky(w, h, horizon);
    this.water(w, h, horizon, scene.time);
    this.buoy(w * scene.buoy, h * .67, scale, scene.lit, scene.pulse);
    this.boat(w * scene.position, h * .728, scale, scene.time, scene.moving, scene.lit);
  }
}
