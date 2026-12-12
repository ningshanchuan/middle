(() => {
  'use strict';

  const mix = (a, b, q) => a + (b - a) * q;
  const ease = (a, b, t) => {
    const q = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return q * q * (3 - 2 * q);
  };
  const noise = n => {
    const value = Math.sin(n * 72.31 + 18.7) * 43758.5453;
    return value - Math.floor(value);
  };

  function ellipse(ctx, x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  }

  function polygon(ctx, points) {
    ctx.beginPath();
    points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
  }

  function facet(ctx, x, y, r, tint) {
    polygon(ctx, [[x - .9*r, y - .35*r], [x - .4*r, y - r], [x + .72*r, y - .65*r],
      [x + r, y + .3*r], [x + .35*r, y + .88*r], [x - .61*r, y + .58*r]]);
    ctx.fillStyle = tint;
    ctx.fill();
    polygon(ctx, [[x - .4*r, y - r], [x + .72*r, y - .65*r], [x + .1*r, y - .03*r], [x - .9*r, y - .35*r]]);
    ctx.fillStyle = '#f6ffed';
    ctx.fill();
    polygon(ctx, [[x + .72*r, y - .65*r], [x + r, y + .3*r], [x + .35*r, y + .88*r], [x + .1*r, y - .03*r]]);
    ctx.fillStyle = '#86b9af';
    ctx.fill();
  }

  function makeSprite(size, paint) {
    const image = document.createElement('canvas');
    image.width = image.height = size;
    paint(image.getContext('2d'), size);
    return image;
  }

  function formulaLabel(ctx, formula, x, y, maxWidth) {
    const base = formula.split('₃')[0];
    const hasSubscript = base.length < formula.length;
    ctx.font = '800 14px Arial, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    if (hasSubscript) {
      const subWidth = ctx.measureText('3').width;
      const baseWidth = Math.min(ctx.measureText(base).width, maxWidth - subWidth);
      ctx.fillText(base, x - subWidth / 2, y - 1, baseWidth);
      ctx.fillText('3', x + baseWidth / 2, y + 2);
    } else {
      ctx.fillText(base, x, y, maxWidth);
    }
  }

  window.IonChamber = function (canvas, species) {
    const ctx = canvas.getContext('2d', {alpha: true});
    const scenery = document.createElement('canvas');
    let w = 0, h = 0, dpr = 1;
    const gems = ['#d6e9dc', '#fff2cc', '#d6eae7'].map(tint => makeSprite(48, (g, size) => {
      facet(g, size / 2, size / 2, size * .40, tint);
    }));
    const haze = makeSprite(320, (g, size) => {
      for (let i = 0; i < 32; i++) {
        const angle = noise(i + 62) * Math.PI * 2;
        const offset = noise(i + 119);
        const x = size * (.50 + Math.cos(angle) * offset * .30);
        const y = size * (.47 + Math.sin(angle) * offset * .26);
        const radius = size * (.12 + noise(i + 185) * .14);
        const light = g.createRadialGradient(x, y, 1, x, y, radius);
        light.addColorStop(0, '#faffffe3');
        light.addColorStop(.35, '#e9fffa5c');
        light.addColorStop(1, '#ccfbed00');
        g.fillStyle = light;
        g.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
    });
    const grains = Array.from({length: 38}, (_, i) => ({
      x: noise(i + 3), y: noise(i + 114), scale: noise(i + 323), sprite: gems[i % gems.length]
    }));
    const tiles = Object.fromEntries(Object.entries(species).filter(([key]) => key !== 'solid').map(([key, term]) => {
      return [key, [false, true].map(selected => makeSprite(80, g => {
        g.scale(2, 2);
        g.translate(20, 20);
        const half = Math.max(12, term.short.length * 4 + 3);
        if (term.shape === 'hex') {
          polygon(g, [[-half, 0], [-half*.63, -10], [half*.63, -10], [half, 0], [half*.63, 10], [-half*.63, 10]]);
        } else {
          g.beginPath();
          g.roundRect(-half, -10, half * 2, 20, term.shape === 'round' ? 5 : 10);
        }
        g.fillStyle = term.color;
        g.fill();
        if (selected) {
          g.lineWidth = 2.5;
          g.strokeStyle = '#fff';
          g.stroke();
        }
        g.fillStyle = '#0b2530';
        formulaLabel(g, term.short, 0, 0, half * 2 - 5);
      }))];
    }));

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const scale = Math.min(devicePixelRatio || 1, 2);
      if (w === bounds.width && h === bounds.height && dpr === scale) return;
      dpr = scale;
      w = bounds.width;
      h = bounds.height;
      canvas.width = scenery.width = Math.round(w * dpr);
      canvas.height = scenery.height = Math.round(h * dpr);
      const g = scenery.getContext('2d');
      g.scale(dpr, dpr);

      const floor = h * .94;
      const shoulder = h * .31;
      ellipse(g, w * .5, h * .96, w * .41, h * .028);
      g.fillStyle = '#071c2470';
      g.fill();

      g.beginPath();
      g.roundRect(w*.061, shoulder, w*.878, floor - shoulder, 17);
      g.fillStyle = '#c2ede50c';
      g.fill();
      g.strokeStyle = '#b3e4db81';
      g.lineWidth = 1.2;
      g.stroke();
      const water = g.createLinearGradient(0, h*.465, 0, floor);
      water.addColorStop(0, '#89d3c64d');
      water.addColorStop(1, '#487e8963');
      g.beginPath();
      g.roundRect(w*.078, h*.465, w*.844, h*.454, [4, 4, 14, 14]);
      g.fillStyle = water;
      g.fill();
      ellipse(g, w*.5, h*.465, w*.42, h*.015);
      g.fillStyle = '#a4dfcf44';
      g.fill();
      g.strokeStyle = '#a9ead680';
      g.stroke();
      g.beginPath();
      g.moveTo(w*.085, h*.51);
      g.lineTo(w*.085, h*.84);
      g.moveTo(w*.90, h*.60);
      g.lineTo(w*.90, h*.86);
      g.strokeStyle = '#defaf45c';
      g.lineWidth = 2;
      g.stroke();

      for (const x of [.245, .755]) {
        g.beginPath();
        g.roundRect(w*(x - .204), h*.015, w*.408, h*.309, 10);
        g.strokeStyle = '#a9e6d599';
        g.lineWidth = 1.2;
        g.stroke();
        g.beginPath();
        g.roundRect(w*(x - .196), h*.043, w*.392, h*.265, 8);
        g.fillStyle = '#adf2de29';
        g.fill();
        ellipse(g, w*x, h*.045, w*.194, h*.015);
        g.fillStyle = '#ccffed4b';
        g.fill();
        g.strokeStyle = '#baf4df70';
        g.stroke();
      }
    }

    function streams(t, clock) {
      const opacity = ease(.06, .23, t) * (1 - ease(.53, .73, t));
      for (const side of [-1, 1]) {
        const x = w * (.5 + side * .255);
        ctx.globalAlpha = opacity;
        ctx.beginPath();
        ctx.moveTo(x, h*.323);
        ctx.bezierCurveTo(x + 4*side, h*.38, w*(.5 + side*.11), h*.43, w*(.5 + side*.055), h*.50);
        ctx.strokeStyle = '#86d8cb60';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.strokeStyle = '#c5fae4bb';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 9]);
        ctx.lineDashOffset = -clock * 38;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.globalAlpha = 1;
    }

    function crystals(t, clock, amount, glass) {
      if (!amount || t < .36) return;
      const birth = ease(.36, .52, t);
      const fall = ease(.54, .99, t);
      const bloom = birth * (1 - fall);
      const radius = Math.min(w * .40, 260) * (.72 + amount * .09) * mix(.48, 1, birth);
      const cloudY = h * mix(.56, .78, fall);
      const cloudHeight = h * mix(.29, .12, fall);
      ctx.globalAlpha = bloom * (glass ? .97 : .26);
      ctx.drawImage(haze, w*.5 - radius, cloudY - cloudHeight*.5, radius*2, cloudHeight);
      if (glass && fall > 0) {
        ctx.globalAlpha = fall * .72;
        ctx.drawImage(haze, w*.5 - radius, h*.85, radius*2, h*.077);
      }
      for (let i = 0; i < 13 + 8 * amount; i++) {
        const {x, y, scale, sprite} = grains[i];
        const bloomX = w * (.5 + (x - .5) * mix(.06, .58, birth));
        const bloomY = h * mix(.54 + (y - .5) * .16 * birth, .907 - y * .038, fall);
        const wobble = Math.sin(clock * 1.5 + i) * (1 - fall) * 5;
        const size = 4 + scale * (glass ? 11 : 6);
        ctx.globalAlpha = birth * (glass ? .82 : .52);
        ctx.drawImage(sprite, bloomX - size / 2 + wobble, bloomY - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
    }

    function draw({t, clock, model, selected, glass}) {
      if (!w || !h || !ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(scenery, 0, 0, w, h);
      streams(t, clock);
      crystals(t, clock, model.solids.length, glass);
      if (glass) return;

      const settled = ease(.51, .96, t);
      for (const ion of model.ions) {
        const {channel, slot, id, pair} = ion;
        const columns = channel === 0 || !model.nitrate ? 3 : 4;
        const originX = w * ((channel === 0 ? .045 : .555) + (slot % columns + .5) * .40 / columns);
        const originY = h * (.093 + Math.floor(slot / columns) * .097);
        const flow = ease(.11 + slot*.008, .52 + slot*.008, t);
        const groupX = pair == null ? 0 : w * (.5 + (pair - (model.solids.length - 1)/2)*.22);
        const jitterX = Math.sin(clock*1.45 + id*2.1) * mix(.8, 5, flow);
        const jitterY = Math.cos(clock*1.72 + id*1.6) * mix(.7, 2.3, flow);
        const freeX = w * (.15 + (ion.freeSlot % 5) * .175);
        const freeY = h * (.51 + Math.floor(ion.freeSlot / 5) * .091);
        const goalX = pair == null ? freeX : groupX + (channel ? 17 : -17);
        const goalY = pair == null ? freeY : h * mix(.455, .82, settled);
        const x = mix(originX, goalX, flow) + jitterX * (pair == null ? 1 : 1 - settled);
        const y = mix(originY, goalY, flow) + jitterY * (pair == null ? 1 : 1 - settled);
        const fade = pair == null ? 1 : 1 - ease(.64, .78, t);
        if (fade <= 0) continue;
        const tracked = selected.has(id);
        ctx.globalAlpha = fade * (selected.size && !tracked ? .70 : 1);
        ctx.drawImage(tiles[ion.key][Number(tracked)], x - 20, y - 20, 40, 40);
      }
      ctx.globalAlpha = 1;

      const fusion = ease(.65, .78, t);
      if (!fusion) return;
      model.solids.forEach((solid, index) => {
        const x = w * (.5 + (index - (model.solids.length - 1)/2)*.22);
        const y = h * mix(.455, .82, settled);
        const tracked = solid.ids.some(id => selected.has(id));
        ctx.globalAlpha = fusion * (selected.size && !tracked ? .70 : 1);
        if (tracked) {
          ellipse(ctx, x, y, 32, 18);
          ctx.fillStyle = '#ecfff24d';
          ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.drawImage(gems[index % gems.length], x - 26, y - 17, 52, 34);
        ctx.fillStyle = '#0b252e';
        ctx.beginPath();
        ctx.roundRect(x - 26, y + 10, 52, 21, 7);
        ctx.fill();
        ctx.fillStyle = '#f3fff9';
        formulaLabel(ctx, species.solid.short, x, y + 20, 45);
      });
      ctx.globalAlpha = 1;
    }

    return {resize, draw};
  };
})();
