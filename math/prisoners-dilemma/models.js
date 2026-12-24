// Models for the prisoner's dilemma lesson. No page code here, so they can be tested on their own.
(root => {
  'use strict';

  // ---------- Neighbors on a grid (rule of Nowak and May, 1992) ----------
  // 0 = cooperates, 1 = defects. Each cell plays its eight neighbors and one round with a copy of itself.
  // A pair of cooperators scores 1 each; a defector scores `temptation` against a cooperator; all else scores 0.
  // Then every cell copies the choice of the best scorer among itself and its neighbors.
  function step(cells, size, temptation) {
    const score = new Float64Array(size * size);
    const next = new Uint8Array(size * size);
    const around = (x, y, visit) => {
      for (let j = Math.max(0, y - 1); j <= Math.min(size - 1, y + 1); j++)
        for (let i = Math.max(0, x - 1); i <= Math.min(size - 1, x + 1); i++) visit(j * size + i);
    };
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let cooperators = 0;
      around(x, y, k => { cooperators += 1 - cells[k]; });
      const k = y * size + x;
      score[k] = cells[k] ? cooperators * temptation : cooperators;
    }
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const own = y * size + x;
      let best = own;
      around(x, y, k => { if (score[k] > score[best] + 1e-9) best = k; });
      next[own] = cells[best];
    }
    return next;
  }

  // ---------- Round-robin tournament ----------
  // Points: both cooperate 3, both defect 1, defect alone 5, cooperate alone 0.
  const POINTS = [[3, 0], [5, 1]];
  // Each rule sees the partner's last move, its own last move, its memory and a random number source.
  const RULES = {
    tft: (theirs) => theirs ?? 0,
    generous: (theirs, mine, memory, random) => theirs === 1 && random() >= 1 / 3 ? 1 : 0,
    grudge: (theirs, mine, memory) => { if (theirs === 1) memory.hurt = true; return memory.hurt ? 1 : 0; },
    shift: (theirs, mine) => mine === undefined ? 0 : theirs === 0 ? mine : 1 - mine,
    kind: () => 0,
    mean: () => 1,
    coin: (theirs, mine, memory, random) => random() < .5 ? 1 : 0
  };

  function seeded(seed) {
    let a = seed >>> 0;
    return () => {
      a = a + 0x6D2B79F5 >>> 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function match(a, b, rounds, slip, random) {
    const memoryA = {}, memoryB = {}, moves = [];
    let lastA, lastB, totalA = 0, totalB = 0;
    for (let i = 0; i < rounds; i++) {
      let moveA = RULES[a](lastB, lastA, memoryA, random);
      let moveB = RULES[b](lastA, lastB, memoryB, random);
      if (slip && random() < slip) moveA = 1 - moveA;
      if (slip && random() < slip) moveB = 1 - moveB;
      totalA += POINTS[moveA][moveB];
      totalB += POINTS[moveB][moveA];
      moves.push([moveA, moveB]);
      lastA = moveA; lastB = moveB;
    }
    return { moves, totalA, totalB };
  }

  // Average points per round for each rule in the lineup. Every player meets every other player.
  function tournament(lineup, slip, seed, rounds = 200, repeats = 5) {
    const players = Object.entries(lineup).flatMap(([rule, count]) => Array(count).fill(rule));
    const random = seeded(seed);
    const total = {}, games = {};
    for (let r = 0; r < repeats; r++)
      for (let i = 0; i < players.length; i++) for (let j = i + 1; j < players.length; j++) {
        const { totalA, totalB } = match(players[i], players[j], rounds, slip, random);
        for (const [rule, points] of [[players[i], totalA], [players[j], totalB]]) {
          total[rule] = (total[rule] || 0) + points;
          games[rule] = (games[rule] || 0) + 1;
        }
      }
    return Object.keys(total).map(rule => ({ rule, average: total[rule] / games[rule] / rounds }))
      .sort((a, b) => b.average - a.average);
  }

  root.DilemmaModels = { step, match, tournament, seeded, POINTS, RULES };
})(typeof window === 'undefined' ? globalThis : window);