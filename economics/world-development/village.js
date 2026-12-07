(() => {
  'use strict';

  const river = new Path2D('M 244 -22 C 245 65 339 92 318 151 C 300 202 256 201 269 244 C 282 290 376 298 399 343 C 421 385 390 427 435 454');
  const road = new Path2D('M -10 304 C 82 296 126 264 196 264 L 291 259 C 365 257 427 232 478 213 C 516 200 569 208 608 189');
  const farm = new Path2D('M 441 296 L 534 260 L 583 300 L 492 340 Z');
  const hill = new Path2D('M 0 99 Q 82 22 135 84 T 263 45 L 235 0 L 0 0 Z');
  const eastHills = new Path2D('M 370 0 Q 402 45 481 27 Q 552 9 600 75 L 600 0 Z');
  const shade = new Path2D('M 0 410 Q 138 340 254 386 T 461 395 Q 565 373 600 356 L 600 425 L 0 425 Z');
  const homes = [[129, 234], [173, 228], [183, 307], [210, 229], [428, 183], [473, 172], [514, 161]];
  const trees = [[67, 177], [82, 154], [72, 128], [99, 140], [144, 110], [216, 121], [225, 146], [97, 336],
    [115, 355], [139, 341], [214, 360], [249, 349], [480, 70], [512, 89], [540, 79], [523, 116], [576, 125],
    [558, 331], [538, 356], [584, 362], [568, 390], [325, 320], [359, 371], [361, 386]];
  const initial = { water: 0, school: 0, road: 0, clinic: 0, internet: 0 };

  function fill(context, path, color) {
    context.fillStyle = color;
    context.fill(path);
  }

  function line(context, path, color, width) {
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.strokeStyle = color;
    context.lineWidth = width;
    context.stroke(path);
  }

  function spot(context, x, y, width, depth, color) {
    context.beginPath();
    context.ellipse(x, y, width, depth, 0, 0, Math.PI * 2);
    context.fillStyle = color;
    context.fill();
  }

  function house(ctx, x, y, size, roof, wall) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    spot(ctx, 7, 11, 26, 12, '#58765345');
    fill(ctx, new Path2D('M -18 -5 L 7 3 L 7 24 L -18 16 Z'), wall);
    fill(ctx, new Path2D('M 7 3 L 25 -8 L 25 13 L 7 24 Z'), '#9b7957');
    fill(ctx, new Path2D('M -23 -4 L -10 -23 L 17 -16 L 8 5 Z'), roof);
    fill(ctx, new Path2D('M 17 -16 L 29 -9 L 8 5 Z'), '#7d503f');
    fill(ctx, new Path2D('M -11 3 L -4 5 L -4 20 L -11 18 Z'), '#6b5e50');
    fill(ctx, new Path2D('M 12 6 L 20 1 L 20 8 L 12 13 Z'), '#e2d6a4');
    ctx.restore();
  }

  function ground(ctx, time) {
    const groundLight = ctx.createLinearGradient(0, 0, 620, 420);
    groundLight.addColorStop(0, '#dce7b6');
    groundLight.addColorStop(1, '#adcfa9');
    ctx.fillStyle = groundLight;
    ctx.fillRect(0, 0, 600, 420);
    fill(ctx, hill, '#aec990');
    fill(ctx, eastHills, '#9ebf8c');
    fill(ctx, shade, '#a2c499');

    for (let i = 0; i < 7; i++) {
      const outline = new Path2D();
      outline.moveTo(-18, 44 + 9 * i);
      outline.quadraticCurveTo(62, 10 + 11 * i, 121, 43 + 9 * i);
      outline.quadraticCurveTo(166, 67 + 9 * i, 226, 31 + 9 * i);
      line(ctx, outline, '#698e6740', 1);
    }
    for (const [x, y] of [[104,268],[185,252],[455,207],[507,213],[244,337]]) {
      spot(ctx, x, y, 38, 13, '#8eb28a68');
    }
    fill(ctx, farm, '#d0ab68');
    ctx.save();
    ctx.clip(farm);
    for (let i = 0; i < 9; i++) {
      line(ctx, new Path2D('M 447 ' + (286 + 10 * i) + ' l 121 -47'), i % 2 ? '#779f62' : '#ece1a0', 4);
    }
    ctx.restore();

    line(ctx, river, '#8bab82', 68);
    line(ctx, river, '#a2d8c9', 62);
    line(ctx, river, '#64b7b7', 51);
    ctx.save();
    ctx.translate(-7, 1);
    ctx.setLineDash([7, 21, 2, 25]);
    ctx.lineDashOffset = -time * 13;
    line(ctx, river, '#c7eee2b8', 2);
    ctx.translate(17, 3);
    ctx.lineDashOffset = -time * 16 + 19;
    line(ctx, river, '#d9f3df8c', 1.4);
    ctx.restore();

    for (let i = 0; i < trees.length; i++) {
      const [x, y] = trees[i];
      spot(ctx, x + 3, y + 6, 10, 5, '#52785854');
      spot(ctx, x, y, 8 + i % 3, 10 + i % 4, ['#4d8869', '#679b66', '#387d64'][i % 3]);
      spot(ctx, x - 2, y - 3, 4, 6, '#a5c78788');
    }

    line(ctx, new Path2D('M -7 292 Q 89 282 166 264 Q 248 260 254 264 M 330 252 Q 425 210 600 208'), '#a68759', 5);
    line(ctx, new Path2D('M -7 292 Q 89 282 166 264 Q 248 260 254 264 M 330 252 Q 425 210 600 208'), '#e3d5a7', 3);
  }

  function development(ctx, values, time) {
    if (values.road > .005) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, values.road * 2);
      line(ctx, road, '#e9d5a2', 19);
      line(ctx, road, '#514e49', 13);
      ctx.setLineDash([7, 11]);
      line(ctx, road, '#e9d39c', 1.4);
      ctx.restore();
    }

    homes.forEach(([x, y], i) => house(ctx, x, y, .72 + (i % 3) * .11, i % 2 ? '#b97053' : '#c08454', '#f2dba4'));
    function project(id, draw) {
      if (values[id] < .005) return;
      ctx.save();
      ctx.globalAlpha = Math.min(1, values[id] * 2.4);
      draw();
      ctx.restore();
    }
    project('water', () => {
      const x = 229, y = 179;
      spot(ctx, x, y + 13, 21, 10, '#557a695b');
      spot(ctx, x, y + 8, 19, 8, '#e2e9c1');
      spot(ctx, x, y + 7, 13, 5, '#66c0c3');
      ctx.translate(0, y);
      line(ctx, new Path2D('M 224 5 l 0 -19 q 0 -5 5 -5 h 7 v 5'), '#365e68', 3);
      line(ctx, new Path2D('M 236 -11 L 236 5'), '#e8f8f0', 1.7);
    });
    project('school', () => {
      house(ctx, 95, 205, 1.25, '#d09741', '#fff0b5');
      line(ctx, new Path2D('M 86 184 v -23'), '#5d694c', 2);
      fill(ctx, new Path2D('M 87 162 h 15 l -5 5 l 5 5 H 87 Z'), '#a64b43');
    });
    project('clinic', () => {
      house(ctx, 389, 214, 1.2, '#bf665a', '#fff1d8');
      line(ctx, new Path2D('M 384 224 L 384 234 M 379 227 L 390 230'), '#b54b4b', 2.7);
    });
    project('internet', () => {
      const tower = new Path2D('M 474 145 L 463 105 L 452 145 M 457 131 L 469 131 M 459 122 L 467 122');
      line(ctx, tower, '#446a6f', 2.8);
      spot(ctx, 463, 103, 3.8, 3.8, '#315a66');
      const pulse = (time * .56) % 1;
      for (let i = 1; i <= 2; i++) {
        ctx.beginPath();
        ctx.arc(463, 103, i * 7 + pulse * 4, -2.63, -.51);
        ctx.strokeStyle = '#215663';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });
  }

  window.DevelopmentVillage = class {
    constructor(canvas, makeSurface, reducedMotion) {
      this.surface = makeSurface(canvas);
      this.bounds = this.surface.fit();
      this.motion = reducedMotion;
      this.ambient = !reducedMotion.matches;
      this.elapsed = 0;
      this.lastFrame = null;
      this.values = { ...initial };
      this.target = { ...initial };
      this.visible = false;
      this.frame = 0;
      this.tick = now => {
        this.frame = 0;
        if (!this.visible || document.hidden) return;
        const delta = this.lastFrame === null ? 0 : Math.min(now - this.lastFrame, 60);
        if (this.ambient) this.elapsed += delta / 1000;
        this.lastFrame = now;
        const easing = 1 - Math.exp(-delta / 95);
        for (const key of Object.keys(this.target)) {
          const gap = this.target[key] - this.values[key];
          this.values[key] += Math.abs(gap) < .002 ? gap : gap * easing;
        }
        this.paint(this.elapsed);
        this.request();
        if (!this.frame) this.lastFrame = null;
      };
      new ResizeObserver(() => { this.bounds = this.surface.fit(); this.paint(this.elapsed); }).observe(canvas);
      new IntersectionObserver(([entry]) => {
        this.visible = entry.isIntersecting;
        if (!this.visible) {
          cancelAnimationFrame(this.frame);
          this.frame = 0;
          this.lastFrame = null;
        }
        this.request();
      }).observe(canvas);
      this.motion.addEventListener('change', () => {
        if (this.motion.matches) {
          this.setAmbient(false);
          this.setProgress(this.target);
        }
      });
      document.addEventListener('visibilitychange', () => {
        this.lastFrame = null;
        this.request();
      });
    }

    setAmbient(ambient) {
      this.ambient = ambient;
      this.lastFrame = null;
      this.request();
    }

    setProgress(values) {
      this.target = { ...values };
      if (!this.visible || this.motion.matches) {
        this.values = { ...values };
        this.paint(this.elapsed);
      }
      this.request();
    }

    request() {
      const changing = !this.motion.matches && Object.keys(this.target).some(key => this.target[key] !== this.values[key]);
      if (this.visible && (this.ambient || changing) && !document.hidden && !this.frame) {
        this.frame = requestAnimationFrame(this.tick);
      }
    }

    paint(time) {
      const { width, height } = this.bounds;
      if (!width || !height) return;
      const ctx = this.surface.context;
      ctx.save();
      ctx.scale(width / 600, height / 420);
      ground(ctx, time);
      development(ctx, this.values, time);
      ctx.restore();
    }
  };
})();
