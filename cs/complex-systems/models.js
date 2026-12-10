/* Original teaching models. Simulation state is independent of the view. */
globalThis.ComplexModels = (() => {
  'use strict';

  const TAU = 2 * Math.PI;
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
  const wrap = (n, size) => ((n % size) + size) % size;
  const lerp = (a, b, mix) => a + (b - a) * mix;
  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function choose(items, weight, rng) {
    let draw = weight.reduce((sum, value) => sum + value, 0) * rng();
    for (let i = 0; i < items.length - 1; i++) {
      draw -= weight[i];
      if (draw < 0) return items[i];
    }
    return items.at(-1);
  }

  function sampledRoute(curve) {
    const raw = Array.from({ length: 121 }, (_, i) => curve(i / 120));
    const lengths = [0];
    for (let i = 1; i < raw.length; i++) {
      lengths.push(lengths[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
    }
    const steps = Math.round(lengths.at(-1) / 12);
    return Array.from({ length: steps + 1 }, (_, i) => {
      const d = lengths.at(-1) * i / steps;
      const upper = lengths.findIndex(s => s >= d);
      const j = upper < 0 ? raw.length - 1 : Math.max(1, upper);
      const mix = (d - lengths[j - 1]) / (lengths[j] - lengths[j - 1]);
      return raw[j].map((value, axis) => lerp(raw[j - 1][axis], value, mix));
    });
  }

  const routes = [
    sampledRoute(t => [101 + 458 * t, 135 - 41 * Math.sin(Math.PI * t)]),
    sampledRoute(t => [101 + 458 * t - 98 * Math.sin(TAU * t), 135 + 189 * Math.sin(Math.PI * t)])
  ];

  class Bridges {
    constructor(scent) {
      this.rng = random(433);
      this.scent = scent;
      this.ticks = 0;
      this.trips = [0, 0];
      this.delivered = 0;
      this.trails = routes.map(path => new Float32Array(path.length));
      this.ants = Array.from({ length: 52 }, () => ({
        route: 0, at: 0, previous: 0, wait: Math.floor(this.rng() * 21),
        home: false, idling: true, lane: this.rng() * 18 - 9, angle: this.rng() * TAU
      }));
    }

    step(fade, spread) {
      this.ticks++;
      if (this.scent) {
        this.trails = this.trails.map(trail => trail.map((value, i) => {
          const nearby = ((trail[i - 1] ?? value) + (trail[i + 1] ?? value)) / 2;
          return lerp(value, nearby, spread) * (1 - fade);
        }));
      }
      for (const ant of this.ants) {
        ant.previous = ant.at;
        if (ant.idling) {
          if (ant.wait-- > 0) continue;
          const weight = this.trails.map(trail => (1.25 + (trail[0] + trail[1] + trail[2]) / 3) ** 2);
          ant.route = choose([0, 1], weight, this.rng);
          this.trips[ant.route]++;
          ant.idling = false;
          continue;
        }
        ant.at += ant.home ? -1 : 1;
        if (ant.home) {
          if (this.scent) this.trails[ant.route][ant.at] += 0.65;
          if (ant.at === 0) {
            this.delivered++;
            ant.home = false;
            ant.idling = true;
            ant.wait = 1 + Math.floor(this.rng() * 7);
          }
        } else if (ant.at === routes[ant.route].length - 1) {
          ant.home = true;
        }
      }
    }
  }

  const gardenW = 33, gardenH = 19;
  const gardenN = gardenW * gardenH;
  const nest = 9 * gardenW + 4;
  function neighbors(i, width, height) {
    const x = i % width, y = Math.floor(i / width);
    const cells = [];
    if (x > 0) cells.push(i - 1);
    if (x < width - 1) cells.push(i + 1);
    if (y > 0) cells.push(i - width);
    if (y < height - 1) cells.push(i + width);
    return cells;
  }
  const gardenNeighbors = Array.from({ length: gardenN }, (_, i) => neighbors(i, gardenW, gardenH));

  class Garden {
    constructor() {
      this.rng = random(3205);
      this.delivered = 0;
      this.ticks = 0;
      this.trail = new Float32Array(gardenN);
      this.nextTrail = new Float32Array(gardenN);
      this.food = new Set([9 * gardenW + 16, 4 * gardenW + 25, 14 * gardenW + 26]);
      this.rocks = new Set([5, 6, 7, 8, 9, 10].map(y => y * gardenW + 20));
      this.ants = Array.from({ length: 75 }, () => ({
        at: nest, previous: nest, direction: 1, home: false, offset: this.rng() * 7 - 3.5
      }));
      this.measureHome();
    }

    measureHome() {
      this.distance = new Int16Array(gardenN).fill(-1);
      this.distance[nest] = 0;
      const queue = [nest];
      for (let q = 0; q < queue.length; q++) {
        const cell = queue[q];
        for (const adj of gardenNeighbors[cell]) {
          if (this.rocks.has(adj) || this.distance[adj] >= 0) continue;
          queue.push(adj);
          this.distance[adj] = this.distance[cell] + 1;
        }
      }
    }

    edit(cell, tool) {
      if (cell === nest) return false;
      if (tool === 'erase' && !this.rocks.has(cell) && !this.food.has(cell)) return false;
      if (tool === 'rock' && this.ants.some(ant => ant.at === cell || ant.previous === cell)) return false;
      this.rocks.delete(cell);
      this.food.delete(cell);
      if (tool === 'rock') {
        this.rocks.add(cell);
        this.trail[cell] = 0;
      }
      if (tool === 'food') this.food.add(cell);
      this.measureHome();
      return true;
    }

    step(fade, spread) {
      this.ticks++;
      for (let i = 0; i < gardenN; i++) {
      if (this.rocks.has(i)) {
          this.nextTrail[i] = 0;
          continue;
        }
        const here = this.trail[i];
        const flow = gardenNeighbors[i].reduce((sum, adj) =>
          this.rocks.has(adj) ? sum : sum + this.trail[adj] - here, 0);
        this.nextTrail[i] = (here + flow * spread / 4) * (1 - fade);
      }
      [this.trail, this.nextTrail] = [this.nextTrail, this.trail];
      for (const ant of this.ants) {
        const at = ant.at;
        ant.previous = at;
        const options = gardenNeighbors[at].filter(cell => !this.rocks.has(cell));
        if (!options.length) continue;
        const homeward = ant.home && this.distance[at] > 0
          ? options.filter(cell => this.distance[cell] === this.distance[at] - 1) : [];
        if (homeward.length) {
          ant.at = homeward[Math.floor(this.rng() * homeward.length)];
        } else {
          const scores = options.map(cell => {
            const direction = cell - at;
            const stride = direction === ant.direction ? 2.7 : direction === -ant.direction ? 0.20 : 1;
            const smell = this.trail[cell];
            return (stride + Math.min(17, smell) * 1.6) *
              (this.food.has(cell) && !ant.home ? 14 : 1);
          });
          ant.at = choose(options, scores, this.rng);
        }
        ant.direction = ant.at - at;
        if (ant.home) {
          // Deposit more near food, giving outbound ants a local scent gradient.
          this.trail[at] += 1.25 / (1 + 2.7 / Math.max(1, this.distance[at]));
          if (ant.at === nest) {
            ant.home = false;
            this.delivered++;
          }
        } else if (this.food.has(ant.at)) {
          ant.home = true;
        }
      }
    }
  }

  const flockPresets = {
    birds: { separation: 6, alignment: 8, cohesion: 4, speed: 2.6, noise: 0.012 },
    fish: { separation: 7, alignment: 9, cohesion: 8, speed: 2.05, noise: 0.01 },
    swarm: { separation: 5, alignment: 1, cohesion: 7, speed: 1.8, noise: 0.40 }
  };
  const worldW = 660, worldH = 385;
  const delta = (a, b, size) => wrap(b - a + size / 2, size) - size / 2;

  class Flock {
    constructor(mode = 'birds') {
      const rng = this.rng = random(39811);
      this.mode = mode;
      this.rules = { ...flockPresets[mode] };
      this.ticks = 0;
      this.predator = null;
      this.agents = Array.from({ length: 58 }, (_, i) => {
        const x = 105 + rng() * 440, y = 72 + rng() * 235;
        const angle = rng() * TAU;
        return { x, y, oldX: x, oldY: y, vx: Math.cos(angle), vy: Math.sin(angle), index: i, wake: [] };
      });
      this.measure();
    }

    measure() {
      let pairs = 0, match = 0;
      this.agents.forEach((a, i) => {
        for (let j = i + 1; j < this.agents.length; j++) {
          const b = this.agents[j];
          if (delta(a.x, b.x, worldW) ** 2 + delta(a.y, b.y, worldH) ** 2 > 72 ** 2) continue;
          // Count pairs pointing within 45 degrees of one another.
          if (a.vx * b.vx + a.vy * b.vy >= Math.SQRT1_2) match++;
          pairs++;
        }
      });
      this.match = pairs ? Math.round(100 * match / pairs) : null;
    }

    step() {
      this.ticks++;
      const predator = this.predator;
      if (predator && !predator.held) {
        predator.oldX = predator.x;
        predator.oldY = predator.y;
        predator.x = wrap(predator.x + 4.25, worldW);
        predator.y += (worldH / 2 + Math.sin(this.ticks / 29) * 97 - predator.y) * .07;
      }
      const rule = this.rules;
      this.agents = this.agents.map(a => {
        let near = 0, clusterX = 0, clusterY = 0, alignX = 0, alignY = 0, avoidX = 0, avoidY = 0;
        for (const b of this.agents) {
          if (a === b) continue;
          const x = delta(a.x, b.x, worldW), y = delta(a.y, b.y, worldH);
          const distance = x * x + y * y;
          if (distance > 72 ** 2 || distance < 0.01) continue;
          near++;
          clusterX += x;
          clusterY += y;
          alignX += b.vx;
          alignY += b.vy;
          if (distance < 26 ** 2) {
            const force = (26 - Math.sqrt(distance)) / 26;
            avoidX -= x * force / 26;
            avoidY -= y * force / 26;
          }
        }
        let x = a.vx + avoidX * rule.separation * 0.17;
        let y = a.vy + avoidY * rule.separation * 0.17;
        if (near) {
          x += (alignX / near - a.vx) * rule.alignment * 0.023 + clusterX / near * rule.cohesion * 0.0016;
          y += (alignY / near - a.vy) * rule.alignment * 0.023 + clusterY / near * rule.cohesion * 0.0016;
        }
        if (predator) {
          const dx = delta(predator.x, a.x, worldW), dy = delta(predator.y, a.y, worldH);
          const distance = Math.hypot(dx, dy);
          if (distance < 87) {
            x += dx / Math.max(distance, 1) * (1 - distance / 87) * 2.8;
            y += dy / Math.max(distance, 1) * (1 - distance / 87) * 2.8;
          }
        }
        const angle = Math.atan2(y, x) + (this.rng() - 0.5) * rule.noise;
        const vx = Math.cos(angle), vy = Math.sin(angle);
        const wake = a.wake;
        if (this.ticks % 3 === 0 && a.index % 3 === 0) {
          wake.unshift([a.x, a.y]);
          if (wake.length > 8) wake.pop();
        }
        return {
          x: wrap(a.x + vx * rule.speed, worldW), y: wrap(a.y + vy * rule.speed, worldH),
          oldX: a.x, oldY: a.y, vx, vy, index: a.index, wake
        };
      });
      if (this.ticks % 6 === 0) this.measure();
    }
  }

  const roadLength = 440;
  const carCount = 20;
  const carLength = 5;
  const freeSpeed = 10;
  const slowSpeed = 7.5;
  class Traffic {
    constructor(delay = 1.4) {
      this.delay = Math.round(delay * 10);
      this.ticks = 0;
      this.peak = 0;
      this.slow = 0;
      this.firstFollower = null;
      this.cars = Array.from({ length: carCount }, (_, i) => {
        const pos = i * roadLength / carCount;
        return { pos, old: pos, speed: freeSpeed };
      });
      this.gaps = [];
    }

    step() {
      const gaps = this.cars.map((car, i) =>
        wrap(this.cars[(i + 1) % carCount].pos - car.pos, roadLength) - carLength);
      this.gaps.push(gaps);
      if (this.gaps.length > this.delay + 1) this.gaps.shift();
      const seen = this.gaps[0];
      this.cars.forEach((car, i) => {
        const target = clamp(freeSpeed + (seen[i] - 17) * 0.85, 0, 16);
        let speed = car.speed + clamp((target - car.speed) * 0.20, -0.62, 0.30);
        if (i === 0 && this.ticks < 13) speed = Math.max(4.5, car.speed - 0.54);
        // A numerical gap guard prevents overlap when delayed braking overshoots.
        car.speed = Math.min(speed, Math.max(0, gaps[i] - 0.25) / 0.1);
        car.old = car.pos;
        car.pos = wrap(car.pos + 0.1 * car.speed, roadLength);
      });
      this.ticks++;
      this.slow = this.cars.filter(car => car.speed < slowSpeed).length;
      if (this.firstFollower === null && this.cars[carCount - 1].speed < slowSpeed) {
        this.firstFollower = carCount - 1;
      }
      this.peak = Math.max(this.peak, this.slow);
    }
  }

  const strategies = ['share', 'keep', 'copy'];
  const move = (strategy, last) => strategy === 'copy' ? (last || 'share') : strategy;
  const points = (a, b) => a === b ? (a === 'share' ? 3 : 1) : (a === 'keep' ? 5 : 0);
  function round(left, right, previous) {
    const a = move(left, previous?.b), b = move(right, previous?.a);
    return { a, b, pointsA: points(a, b), pointsB: points(b, a) };
  }

  const rounds = 6;
  const payoff = strategies.map(left => strategies.map(right => {
    let previous, total = 0;
    for (let i = 0; i < rounds; i++) {
      previous = round(left, right, previous);
      total += previous.pointsA;
    }
    return total;
  }));

  function evolve(mix) {
    const offspring = payoff.map((scores, i) =>
      mix[i] * scores.reduce((sum, score, j) => sum + mix[j] * score, 0));
    const total = offspring.reduce((sum, share) => sum + share, 0);
    return offspring.map(share => share / total);
  }

  // A fixed origin and protection order keep the comparisons repeatable.
  const gridSize = 13, population = gridSize ** 2, origin = (population - 1) / 2;
  const contacts = Array.from({ length: population }, (_, i) => neighbors(i, gridSize, gridSize));
  const order = Array.from({ length: population }, (_, i) => i).filter(i => i !== origin);
  const protectionRng = random(11329);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(protectionRng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }

  const susceptible = 0, infectious = 1, removed = 2, vaccinated = 3;
  class Spread {
    constructor(coverage) {
      this.cells = new Uint8Array(population);
      this.cells[origin] = infectious;
      this.ticks = 0;
      this.active = 1;
      this.total = 1;
      this.protectedCount = Math.round(coverage * population / 100);
      for (const i of order.slice(0, this.protectedCount)) this.cells[i] = vaccinated;
    }

    step() {
      if (!this.active) return;
      const next = this.cells.slice();
      for (let i = 0; i < population; i++) {
        if (this.cells[i] !== infectious) continue;
        next[i] = removed;
        for (const adj of contacts[i]) {
          if (this.cells[adj] === susceptible) next[adj] = infectious;
        }
      }
      this.cells = next;
      this.ticks++;
      this.active = next.reduce((count, state) => count + Number(state === infectious), 0);
      this.total += this.active;
    }
  }

  return { TAU, clamp, wrap, lerp, random, routes, Bridges, Garden, gardenW, gardenH, nest,
    worldW, worldH, delta, flockPresets, Flock, roadLength, slowSpeed, Traffic,
    strategies, rounds, round, evolve, gridSize, Spread, infectious, removed, vaccinated };
})();


