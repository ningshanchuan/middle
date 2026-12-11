(() => {
  'use strict';

  const W = 1000;
  const H = 415;
  const DURATION = 5200;
  const TURN_FRAME = .59;
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (a, b, t) => {
    const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
  const path = (ctx, d, fill, stroke, width = 1) => {
    const p = new Path2D(d);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(p);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke(p);
    }
  };
  const ellipse = (ctx, x, y, rx, ry, color) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  };
  const radial = (ctx, x, y, radius, stops) => {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    stops.forEach(([t, color]) => gradient.addColorStop(t, color));
    return gradient;
  };

  function grotto() {
    const surface = document.createElement('canvas');
    surface.width = W * 2;
    surface.height = H * 2;
    const ctx = surface.getContext('2d');
    ctx.scale(2, 2);
    const stone = ctx.createLinearGradient(0, 0, 900, H);
    stone.addColorStop(0, '#13192e');
    stone.addColorStop(.51, '#3c3650');
    stone.addColorStop(1, '#25233b');
    ctx.fillStyle = stone;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = radial(ctx, 711, 135, 290, [[0, '#ffd18f'], [.22, '#b97564'], [.49, '#68495c'], [1, '#39314a00']]);
    ctx.fillRect(390, 0, 610, H);
    path(ctx, 'M606 302 625 226 636 176 653 135 672 90 697 67 720 78 748 106 762 150 768 191 786 241 802 291Z', '#b17567');
    const door = ctx.createLinearGradient(0, 65, 0, 307);
    door.addColorStop(0, '#f5ba81');
    door.addColorStop(.52, '#ffdaa0');
    door.addColorStop(1, '#fff0c3');
    path(ctx, 'M632 297 651 218 657 176 677 133 688 102 707 80 729 101 748 142 746 163 766 219 780 289Z', door);
    path(ctx, 'M638 285 669 242 686 238 704 220 732 230 739 221 759 229 780 289Z', '#d1947d');
    path(ctx, 'M641 294 685 260 711 263 744 245 776 260 785 286Z', '#e7af86');
    ellipse(ctx, 711, 165, 16, 16, '#ffebbb');
    path(ctx, 'M672 239 684 212 694 202 691 222 704 213 698 228 712 227 698 241Z', '#a96168');
    path(ctx, 'M748 268 758 236 762 204 767 232 778 228 775 249 786 241 782 263Z', '#a16263');

    path(ctx, 'M0 0H1000V183L925 186 875 155 846 118 808 95 787 69 751 66 726 48 688 53 664 76 643 109 618 131 589 176 544 160 532 121 503 110 486 129 454 132 428 100 391 109 365 148 327 140 298 172 247 182 226 224 181 229 156 268 93 252 0 290Z', '#29283f');
    path(ctx, 'M0 0H1000V91L928 96 868 70 809 64 748 37 696 46 669 36 637 66 602 73 570 106 538 103 512 74 465 89 425 64 376 78 349 98 296 96 251 142 222 131 176 151 154 188 122 169 66 209 0 200Z', '#1b2036');
    path(ctx, 'M0 0H1000V33L904 49 835 30 779 39 725 14 643 28 604 48 555 35 523 52 471 49 374 40 305 68 244 77 212 109 172 97 125 123 83 112 31 152 0 153Z', '#11192d');
    path(ctx, 'M0 77 93 104 128 93 169 115 155 179 129 197 124 244 170 289 168 333 0 356Z', '#1b2339');
    path(ctx, 'M1000 125 950 144 934 198 891 227 864 264 813 280 792 314 1000 364Z', '#27273e');
    path(ctx, 'M1000 91 946 111 918 191 868 205 851 256 818 275 1000 314Z', '#1a2036');
    path(ctx, 'M165 267 211 218 241 201 259 165 271 169 256 205 228 235 210 252Z', '#55506a');
    path(ctx, 'M527 158 551 166 581 187 605 154 627 141 603 176 586 202 555 184Z', '#6d5266');

    const floor = ctx.createLinearGradient(0, 267, 0, H);
    floor.addColorStop(0, '#51414e');
    floor.addColorStop(.59, '#302f48');
    floor.addColorStop(1, '#151c32');
    path(ctx, 'M0 320 115 315 221 320 301 302 385 305 446 286 506 287 574 275 626 282 694 263 749 267 800 275 871 274 931 292 1000 288V415H0Z', floor);
    path(ctx, 'M702 269 751 270 720 286 668 302 621 318 573 340 539 369 375 394 401 374 465 348 492 326 541 306 618 293Z', '#946769');
    path(ctx, 'M718 271 702 284 644 302 602 317 563 338 528 351 469 361 501 344 534 329 573 313 632 298Z', '#c08a77');
    path(ctx, 'M170 362 239 347 294 352 332 340 398 344 340 354 287 367 245 368 212 380Z', '#57485d');
    path(ctx, 'M646 348 703 324 740 332 795 309 859 306 925 323 883 342 812 338 772 365 725 361Z', '#47394f');
    path(ctx, 'M0 359 68 342 159 357 196 372 258 380 306 415H0ZM1000 327 947 320 901 339 861 341 809 369 765 379 742 415H1000Z', '#121a2e');
    path(ctx, 'M0 390 100 383 167 401 231 403 246 415H0ZM1000 358 974 368 916 365 882 395 822 395 802 415H1000Z', '#0c1427');

    // Speckle the painted stone without making new random positions between frames.
    let seed = 271;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 19000; i++) {
      const x = random() * W;
      const y = random() * H;
      ctx.fillStyle = i % 3 ? '#fff0d612' : '#09102028';
      ctx.fillRect(x, y, .4 + random() * 1.2, .4 + random() * .65);
    }
    return surface;
  }

  function figure(ctx, { x, y, right, walk, gesture, lit, orpheus, fade }) {
    ctx.save();
    ctx.globalAlpha = fade;
    ellipse(ctx, x, y + 3, 22, 4, '#100e205c');
    ctx.translate(x, y);
    ctx.scale(right ? 1 : -1, 1);
    const hem = ctx.createLinearGradient(-24, -76, 25, -18);
    hem.addColorStop(0, orpheus ? '#4a273d' : '#394a68');
    hem.addColorStop(1, orpheus ? '#c5765a' : '#aa8eb5');
    const edge = orpheus ? '#f6c591' : '#e9c9d8';
    const leg = orpheus ? '#b97e69' : '#be8faa';
    const skin = orpheus ? '#eaba94' : '#ebbdad';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (!orpheus) {
      path(ctx, 'M-6 -93Q-21 -94 -22 -79L-31 -53 -13 -59 -3 -75Z', '#281a39', '#aa86a7');
      path(ctx, 'M-12 -86C-39 -79 -24 -65 -45 -60Q-47 -54 -65 -52C-35 -43 -25 -63 -16 -58L-7 -75Z', '#806b934f', '#bc9aba86');
    }
    path(ctx, `M-8 -36Q-11 -22 ${-10 + walk} -11L${-11 + walk} 0h6 M8 -35Q10 -20 ${10 - walk} -10L${9 - walk} 0h6`, null, leg, 4);
    const skirt = orpheus ? 'M-14 -75Q-1 -84 13 -75L16 -56 19 -32Q0 -21 -18 -31L-13 -48Z'
      : 'M-12 -76Q0 -81 12 -76L13 -62 9 -52 17 -28 23 -9Q0 1 -26 -9L-17 -26 -10 -51Z';
    path(ctx, skirt, hem, edge, 1.1);
    path(ctx, orpheus ? 'M-11 -72Q4 -63 11 -55L16 -33M-12 -54Q0 -50 15 -52M-7 -49 -11 -34'
      : 'M-9 -73Q0 -64 9 -61M-10 -52Q0 -46 10 -52M-6 -49Q-9 -24 -17 -10M3 -48 6 -11M8 -40 15 -13', null, '#f6d2b89c', 1.05);
    path(ctx, `M9 -71Q${18 + 5 * gesture} ${-59 - 5 * gesture} ${22 + 15 * gesture} ${-62 - 7 * gesture}L${25 + 24 * gesture} ${-64 - 16 * gesture}`, null, skin, 4);
    path(ctx, 'M-12 -71 -20 -56 -14 -42', null, leg, 4);
    path(ctx, 'M-4 -81 -4 -86Q-11 -90 -11 -99Q-11 -110 0 -111Q11 -110 10 -98L13 -94 9 -92 8 -87 2 -85 3 -78Z', skin);
    path(ctx, orpheus ? 'M-12 -97Q-18 -110 -7 -113Q-1 -118 10 -111L10 -105 5 -107 1 -102 -4 -104 -6 -96Z'
      : 'M-12 -94Q-17 -109 -8 -112Q0 -117 10 -110L10 -104Q2 -105 -2 -101L-6 -93Z', '#261d34', edge, .8);
    ellipse(ctx, 6, -98, 1, .9, '#3a2431');
    path(ctx, orpheus ? 'M-10 -107Q-4 -114 6 -110m-12 1-3-3m6 2 2-4'
      : 'M-13 -101Q-9 -113 9 -106M-11 -103 -16 -111', null, edge);
    if (orpheus) {
      path(ctx, 'M-15 -40Q-28 -58 -34 -54Q-39 -47 -32 -38Q-25 -29 -18 -36L-14 -45M-32 -51 -19 -46M-30 -49 -28 -38M-25 -48 -24 -36M-21 -47 -21 -37', null, '#f5c890', 1.5);
    }
    if (lit > .02) {
      ctx.globalAlpha = fade * lit * .37;
      path(ctx, skirt, edge, '#fff2c6', 1.6);
    }
    ctx.restore();
  }

  window.makeMythStage = (canvas, onState) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const background = grotto();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let state = reduced.matches ? 'atTurn' : 'playing';
    let elapsed = reduced.matches ? DURATION * TURN_FRAME : 0;
    let target = 0;
    let lamp = target;
    let frame = 0;
    let last = 0;
    let visible = false;
    let width, height;
    let stageView;

    function setState(next) {
      state = next;
      onState(state);
    }

    function paint() {
      if (!width || !height) return;
      const view = Math.max(width / W, height / H);
      const progress = elapsed / DURATION;
      const climb = ease(0, .55, progress);
      const turn = ease(.46, .58, progress);
      const fall = ease(.59, 1, progress);
      const walking = (1 - climb) * Math.sin(progress * 58) * 7;
      const eX = 383 + climb * 78 - fall * 101;
      const eY = 365 - climb * 44 + fall * 33;
      const oX = 505 + climb * 103;
      const oY = 339 - climb * 41;
      const lx = mix(eX, oX, lamp);
      const ly = mix(eY, oY, lamp) - 58;
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      const offset = (width - W * view) / 2;
      stageView = { offset, view, eX, oX };
      ctx.translate(offset, (height - H * view) / 2);
      ctx.scale(view, view);
      ctx.drawImage(background, 0, 0, W, H);

      const light = radial(ctx, 710, 169, 210, [[0, '#fff0ba39'], [.55, '#ffd08b14'], [1, '#ffd08b00']]);
      ctx.globalAlpha = .35 + climb * .65;
      ctx.fillStyle = light;
      ctx.fillRect(500, 0, 420, 379);
      ctx.globalAlpha = 1;
      const beam = ctx.createLinearGradient(0, 4, 0, ly + 77);
      beam.addColorStop(0, '#ffdf9b12');
      beam.addColorStop(.65, '#ffdf9b27');
      beam.addColorStop(1, '#ffd09603');
      path(ctx, `M${lx + 78} 0H${lx + 101}L${lx + 66} ${ly + 74}Q${lx - 4} ${ly + 111} ${lx - 69} ${ly + 70}Z`, beam);
      ctx.fillStyle = radial(ctx, lx, ly, 104, [[0, '#ffd2ad3b'], [.56, '#f7b88524'], [1, '#ffc57d00']]);
      ctx.fillRect(lx - 106, ly - 106, 212, 212);
      ellipse(ctx, lx, ly + 64, 58, 11, '#f8ca9b24');
      for (let i = 0; i < 34; i++) {
        const pt = (i * .077 + elapsed * .000034) % 1;
        const x = 276 + i * 79 % 465 + Math.sin(pt * 5 + i) * 11;
        const y = 75 + pt * 279;
        const a = (.16 + .38 * Math.exp(-(((lx - x) / 100) ** 2))) * Math.sin(pt * Math.PI);
        ctx.globalAlpha = a;
        ellipse(ctx, x, y, i % 5 === 0 ? 1.75 : .8, i % 5 === 0 ? 1.6 : .8, '#ffdeaa');
      }
      ctx.globalAlpha = 1;
      figure(ctx, { x: eX, y: eY, right: true, walk: -walking, gesture: turn * (1 - fall),
        orpheus: false, lit: 1 - lamp, fade: 1 - fall * (.94 - .31 * (1 - lamp)) });
      figure(ctx, { x: oX, y: oY, right: progress < .51, walk: walking, gesture: turn * (1 - fall * .62),
        orpheus: true, lit: lamp, fade: 1 });
      if (fall > 0 && fall < 1) {
        for (let i = 0; i < 20; i++) {
          const x = 465 - 90 * fall + Math.cos(i * 5.82) * (i + 2) * (1 + fall);
          const y = 268 - (i % 8) * 9 + fall * (22 + i * 2);
          ctx.globalAlpha = Math.sin(Math.PI * fall) * .7;
          ellipse(ctx, x, y, i % 5 ? .9 : 1.8, 1.1, '#edbace');
        }
        ctx.globalAlpha = 1;
      }
    }

    const schedule = () => {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
    };

    function tick(now) {
      frame = 0;
      const dt = last ? Math.min(46, now - last) : 16;
      last = now;
      if (state === 'playing') {
        elapsed = Math.min(DURATION, elapsed + dt);
        if (elapsed === DURATION) setState('ended');
      }
      lamp = reduced.matches ? target : mix(lamp, target, 1 - Math.exp(-dt / 72));
      if (Math.abs(lamp - target) < .001) lamp = target;
      paint();
      if (state === 'playing' || lamp !== target) schedule();
      else last = 0;
    }

    const resize = new ResizeObserver(() => {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      paint();
    });
    resize.observe(canvas);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      last = 0;
      if (visible && (state === 'playing' || lamp !== target)) schedule();
    });
    observer.observe(canvas);
    document.addEventListener('visibilitychange', () => {
      last = 0;
      if (state === 'playing' || lamp !== target) schedule();
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches) {
        elapsed = DURATION * TURN_FRAME;
        setState('atTurn');
      } else {
        setState('paused');
      }
      last = 0;
      lamp = target;
      paint();
    });
    onState(state);

    return {
      focus(value) {
        target = value;
        if (reduced.matches) {
          lamp = target;
          paint();
        } else {
          schedule();
        }
      },
      lightAt(x) {
        if (!stageView) return target;
        const { offset, view, eX, oX } = stageView;
        const stageX = (x - offset) / view;
        return Math.max(0, Math.min(1, (stageX - eX) / (oX - eX)));
      },
      pause() {
        if (state === 'playing') setState('paused');
      },
      toggle() {
        if (reduced.matches) {
          if (state === 'atTurn') {
            elapsed = 0;
            setState('before');
          } else {
            elapsed = DURATION * TURN_FRAME;
            setState('atTurn');
          }
          paint();
          return;
        } else if (state === 'playing') {
          setState('paused');
        } else {
          if (state === 'ended') elapsed = 0;
          last = 0;
          setState('playing');
        }
        schedule();
      }
    };
  };
})();
