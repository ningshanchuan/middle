/* Planar pin-jointed truss. The left bearing is pinned and the right can slide. */
const BridgeTruss = (() => {
  const nodes = [[0, 0], [1, 0], [2, 0], [3, 0], [.5, .72], [1.5, .72], [2.5, .72]];
  const edges = [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [0, 4], [4, 1], [1, 5], [5, 2], [2, 6], [6, 3]];
  // Fictional model-bar limits in newtons. EA is axial rigidity, also in newtons.
  const parts = {
    deck: {cost: 2, rigidity: 3800, pull: 20, push: 20},
    wood: {cost: 1, rigidity: 1700, pull: 23, push: 15},
    steel: {cost: 3, rigidity: 4800, pull: 35, push: 29}
  };
  const fixed = [0, 1, 7]; // x,y at node 0; y at node 3
  const free = nodes.flatMap((_, i) => [2 * i, 2 * i + 1]).filter(i => !fixed.includes(i));
  const zero = () => Array(2 * nodes.length).fill(0);

  // Eliminate a small dense system with partial pivoting. A free mechanism has a zero pivot.
  function solve(matrix, load) {
    const rows = free.map(i => [...free.map(j => matrix[i][j]), load[i]]);
    const n = rows.length;
    for (let col = 0; col < n; col++) {
      let pivot = col;
      for (let row = col + 1; row < n; row++) {
        if (Math.abs(rows[row][col]) > Math.abs(rows[pivot][col])) pivot = row;
      }
      if (Math.abs(rows[pivot][col]) < 1e-7) return null;
      [rows[col], rows[pivot]] = [rows[pivot], rows[col]];
      for (let row = col + 1; row < n; row++) {
        const scale = rows[row][col] / rows[col][col];
        for (let j = col; j <= n; j++) rows[row][j] -= scale * rows[col][j];
      }
    }
    const displacement = zero();
    for (let row = n - 1; row >= 0; row--) {
      let value = rows[row][n];
      for (let col = row + 1; col < n; col++) value -= rows[row][col] * displacement[free[col]];
      displacement[free[row]] = value / rows[row][row];
    }
    return displacement;
  }

  function analyze(materials, weight) {
    if (materials.slice(0, 3).includes('none')) return {kind: 'deck'};
    const matrix = zero().map(zero);
    const bars = edges.map(([a, b], i) => {
      const part = parts[materials[i]];
      if (!part) return null;
      const x = nodes[b][0] - nodes[a][0], y = nodes[b][1] - nodes[a][1];
      const length = Math.hypot(x, y);
      const direction = [-x / length, -y / length, x / length, y / length];
      const ids = [2 * a, 2 * a + 1, 2 * b, 2 * b + 1];
      const stiffness = part.rigidity / length;
      ids.forEach((row, j) => ids.forEach((col, k) => {
        matrix[row][col] += stiffness * direction[j] * direction[k];
      }));
      return {ids, direction, stiffness, part};
    });
    const atJoint = [0, 1, 2, 3].map(joint => {
      const load = zero();
      load[2 * joint + 1] = -weight;
      const movement = solve(matrix, load);
      if (!movement) return null;
      const forces = bars.map(bar => bar ? bar.stiffness * bar.ids.reduce((sum, id, k) => (
        sum + bar.direction[k] * movement[id]
      ), 0) : 0);
      return {movement, forces};
    });
    if (atJoint.includes(null)) return {kind: 'unstable'};

    // A moving point load is shared by the two deck joints around it. Responses
    // vary linearly between joints, so the first limit crossing can be found exactly.
    const interpolate = (a, b, fraction) => a.map((value, i) => value + (b[i] - value) * fraction);
    const sample = position => {
      const x = Math.max(0, Math.min(3, position));
      const j = Math.min(2, Math.floor(x));
      const left = atJoint[j], right = atJoint[j + 1];
      return {
        movement: interpolate(left.movement, right.movement, x - j),
        forces: interpolate(left.forces, right.forces, x - j)
      };
    };
    let peak = {ratio: 0, bar: 0, force: 0, x: 0};
    for (let j = 1; j < atJoint.length; j++) {
      let first = null;
      bars.forEach((bar, i) => {
        if (!bar) return;
        const force = atJoint[j].forces[i];
        const limit = force >= 0 ? bar.part.pull : -bar.part.push;
        const ratio = force / limit;
        if (ratio > peak.ratio) peak = {ratio, bar: i, force, x: j};
        if (ratio <= 1 + 1e-9) return;
        const start = atJoint[j - 1].forces[i];
        const x = j - 1 + (limit - start) / (force - start);
        if (!first || x < first.x) first = {ratio: 1, bar: i, force: limit, x};
      });
      if (first) return {kind: 'break', end: first.x, peak: first, sample};
    }
    return {kind: 'pass', end: 3.47, peak, sample};
  }

  return {nodes, edges, parts, analyze};
})();
