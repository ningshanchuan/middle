(() => {
  'use strict';
  function randomSequence(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function fit(canvas) {
    const {width, height} = canvas.getBoundingClientRect();
    if (!width || !height) return null;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.max(1, Math.round(width * density));
    const pixelHeight = Math.max(1, Math.round(height * density));
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return {ctx, width, height};
  }

  function shape(ctx, path, fill) {
    ctx.fillStyle = fill;
    ctx.fill(new Path2D(path));
  }

  function oval(ctx, x, y, rx, ry, fill, rotation = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rotation, 0, 2 * Math.PI);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function gradient(ctx, x1, y1, x2, y2, colors) {
    const paint = ctx.createLinearGradient(x1, y1, x2, y2);
    colors.forEach((color, index) => paint.addColorStop(index / (colors.length - 1), color));
    return paint;
  }

  function landscape(canvas) {
    const surface = fit(canvas);
    if (!surface) return;
    const {ctx, width, height} = surface;
    const random = randomSequence(464);
    ctx.scale(width / 900, height / 370);
    ctx.fillStyle = gradient(ctx, 0, 0, 0, 285, ['#1f3f39', '#487360', '#b9bf83', '#f0cd8d']);
    ctx.fillRect(0, 0, 900, 370);
    ctx.save();
    ctx.scale(1, width * 370 / (height * 900));
    const sunHeight = 142 * height * 900 / (width * 370);
    const radius = Math.min(65, height * 90 / width);
    const halo = ctx.createRadialGradient(686, sunHeight, 4, 686, sunHeight, radius * 2.5);
    halo.addColorStop(0, '#ffe1a8b8');
    halo.addColorStop(1, '#ffe1a800');
    oval(ctx, 686, sunHeight, radius * 2.5, radius * 2.5, halo);
    oval(ctx, 686, sunHeight, radius, radius, '#ffe1a5');
    ctx.restore();
    shape(ctx,'M0 226 Q116 107 238 196 Q330 236 440 171 Q513 129 610 191 Q743 240 900 153 V370 H0Z','#7d9b74');
    shape(ctx,'M0 202 Q122 158 231 220 Q365 292 526 221 Q710 145 900 248 V370 H0Z','#5d8364');
    shape(ctx,'M0 251 C180 261 268 209 445 253 C622 291 784 199 900 238 V370 H0Z','#426f55');
    shape(ctx,'M0 284 C189 237 250 340 451 288 C583 252 745 278 900 261 V370 H0Z',gradient(ctx,0,240,0,370,['#416d51','#294e3d']));

    for (let i = 0; i < 185; i++) {
      const x = random() * 900;
      const y = 237 + random() * 143;
      const base = 3 + random() * (x < 150 || x > 750 ? 25 : 13);
      ctx.strokeStyle = i % 4 === 0 ? '#d6c0847e' : '#193d346d';
      ctx.lineWidth = .9 + random();
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.quadraticCurveTo(x-3,y-base*.5,x+base*.32,y-base);
      ctx.stroke();
      if (i % 13 === 0) oval(ctx,x+base*.32,y-base,2.6,3.9,'#e2bd77b0',.35);
    }
    for (let i = 0; i < 1200; i++) {
      const x = random() * 900;
      const y = random() * 370;
      ctx.fillStyle = i % 2 ? '#fff3bc13' : '#152d3513';
      ctx.fillRect(x,y,1 + random() * 2,1);
    }
  }

  function bird(canvas, style) {
    const ctx = canvas.getContext('2d');
    const pal = {
      hawk:['#e0a66c','#a15733','#6e3f30','#f6d296','#4b342e','#eed498'],
      dove:['#b9ddd0','#5b9c9b','#346563','#e1efe1','#344f57','#e1b887'],
      player:['#efd68e','#b48a4e','#756742','#fbebba','#524338','#e6ae63']
    }[style];
    const [light,mid,deep,bib,outline,beak] = pal;
    ctx.clearRect(0,0,320,240);
    oval(ctx,154,222,93,10,'#18291e62');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#49382d';
    ctx.lineWidth = 6;
    ctx.stroke(new Path2D('M150 188 L141 212 L156 216 M141 212 L131 216 M180 190 L180 214 L194 218 M180 214 L170 218'));
    shape(ctx,'M108 158 C82 150 59 157 28 178 C63 183 82 186 126 178Z',deep);
    shape(ctx,'M106 116 C121 97 149 91 181 98 C208 88 244 102 254 131 C273 180 218 205 175 201 C137 200 110 186 92 158 C86 149 91 133 106 116Z',gradient(ctx,102,97,211,205,[light,mid,deep]));
    shape(ctx,'M153 108 C165 84 178 70 202 66 C222 60 248 65 258 81 C274 105 252 124 253 145 C246 155 228 167 206 172 C207 142 169 140 153 108Z',gradient(ctx,181,75,235,161,[light,bib,light]));
    shape(ctx,'M141 118 C154 108 178 107 195 120 C209 143 198 161 178 173 C164 182 133 188 99 171 C112 158 106 144 141 118Z',mid);
    ctx.lineWidth = 3;
    ctx.strokeStyle = deep;
    ctx.stroke(new Path2D('M179 134 Q158 137 143 152 M184 145 Q164 150 149 163 M171 161 Q152 166 140 170'));
    if (style === 'hawk') {
      shape(ctx,'M180 80 Q164 64 173 53 L195 68 Q192 58 193 52 L213 66Z',light);
      shape(ctx,'M217 85 Q236 76 248 89 L229 95Z',deep);
    } else if (style === 'dove') {
      oval(ctx,219,117,16,8,'#9ccbb9',-.41);
      oval(ctx,217,126,13,5,'#78aaa2',-.41);
    } else {
      oval(ctx,223,115,12,7,'#edc177',-.32);
    }
    shape(ctx,'M249 99 Q267 92 286 104 Q278 119 255 113Z',beak);
    ctx.strokeStyle = outline;
    ctx.stroke(new Path2D('M256 106 L277 106'));
    oval(ctx,235,96,10,10,'#ffedb7');
    oval(ctx,237,96,5.7,6.8,'#1d2928');
    oval(ctx,239,93,2,2,'#fff7d9');
  }

  function bat(canvas, first) {
    const ctx = canvas.getContext('2d');
    const fur = first ? '#af806f' : '#8e8cb1';
    const face = first ? '#dfae8e' : '#b8aac8';
    ctx.clearRect(0,0,300,205);
    const membrane = gradient(ctx,40,40,180,167,['#9b80a5','#634c76','#403c63']);
    shape(ctx,'M148 103 C106 97 61 29 13 26 C35 60 35 83 26 120 C68 101 84 125 82 148 C110 130 121 149 130 170 L145 143 L157 157 C172 141 187 135 196 153 C199 128 216 107 249 118 C242 92 252 65 279 43 C227 44 179 85 155 93Z',membrane);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#d4b9cf70';
    ctx.stroke(new Path2D('M139 110 Q82 63 13 26 M139 119 Q74 101 26 120 M142 121 Q99 123 82 148 M154 117 Q199 63 279 43 M156 126 Q198 101 249 118 M158 129 Q190 129 196 153'));
    oval(ctx,148,128,33,43,fur,.05);
    shape(ctx,'M124 101 Q104 72 119 48 Q137 61 140 90 M164 93 Q165 65 187 56 Q201 81 179 108Z',fur);
    shape(ctx,'M124 89 Q116 74 122 62 Q132 73 133 89 M172 92 Q174 75 184 68 Q188 82 179 94Z','#e4a1a4');
    oval(ctx,151,106,34,28,face);
    oval(ctx,137,102,5,7,'#272438');
    oval(ctx,165,102,5,7,'#272438');
    oval(ctx,137,99,1.6,2,'#fff1ca');
    oval(ctx,166,99,1.6,2,'#fff1ca');
    oval(ctx,152,114,7,5,'#6a4d5f');
    ctx.strokeStyle = '#49334a';
    ctx.stroke(new Path2D('M145 123 Q153 128 161 122'));
  }

  function nest(canvas) {
    const surface = fit(canvas);
    if (!surface) return;
    const {ctx,width,height} = surface;
    const random = randomSequence(720);
    ctx.fillStyle = gradient(ctx,0,0,width,height,['#283f35','#63775b','#283d34']);
    ctx.fillRect(0,0,width,height);
    const rx = Math.min(width *.44,265);
    const ry = height *.35;
    ctx.translate(width / 2,height * .57);
    oval(ctx,2,9,rx+13,ry+6,'#172b2871');
    oval(ctx,0,0,rx,ry,'#51412d');
    oval(ctx,0,0,rx*.73,ry*.65,'#332a1d');
    const reeds = ['#c49c63','#a58153','#685735','#806546','#e0c18a','#766740'];
    for (let i = 0; i < 570; i++) {
      const angle = random() * Math.PI * 2;
      const r = .65 + random() * .4;
      const x = Math.cos(angle) * rx * r;
      const y = Math.sin(angle) * ry * r;
      const length = .09 + random() * .47;
      ctx.lineWidth = .5 + random() * 1.8;
      ctx.strokeStyle = reeds[i % reeds.length];
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.quadraticCurveTo(Math.cos(angle+length/2)*rx*r,Math.sin(angle+length/2)*ry*r,Math.cos(angle+length)*rx*r,Math.sin(angle+length)*ry*r);
      ctx.stroke();
    }
  }

  function egg(canvas, index, foreign, resemblance) {
    const ctx = canvas.getContext('2d');
    const random = randomSequence(389 + index * 57);
    const difference = foreign ? (5 - resemblance) / 4 : 0;
    ctx.clearRect(0,0,180,220);
    ctx.save();
    ctx.translate(90,110);
    ctx.rotate((index - 1) * .17);
    ctx.scale(.84,.87);
    const shell = new Path2D('M0 -99 C32 -99 70 -28 73 18 C80 69 40 97 0 96 C-45 96 -79 69 -73 17 C-70 -32 -34 -99 0 -99Z');
    oval(ctx,6,83,64,20,'#20190f77');
    ctx.fillStyle = gradient(ctx,-57,-61,67,81,[`hsl(${66-27*difference} 49% 94%)`,`hsl(${61-21*difference} 36% 75%)`,'#8f7856']);
    ctx.fill(shell);
    ctx.clip(shell);
    for (let i = 0; i < 95 - difference * 61; i++) {
      const x = (random() - .5) * 147;
      const y = (random() - .44) * 197;
      const spot = 1 + random() * 4;
      oval(ctx,x,y,spot,spot*(.42 + random()*.66),i % 4 ? '#64583b86' : '#4f423395',random()*3);
    }
    if (difference > 0) {
      ctx.strokeStyle = `rgb(121 86 60 / ${difference})`;
      ctx.lineWidth = 3.6;
      ctx.lineCap = 'round';
      ctx.stroke(new Path2D('M-22 37 Q-12 32 -7 34 M6 44 Q14 36 25 38'));
    }
    ctx.restore();
  }

  window.AnimalGameArt = {fit, landscape, bird, bat, nest, egg};
})();
