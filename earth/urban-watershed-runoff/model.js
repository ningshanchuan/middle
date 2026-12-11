/* One bucket per block, one delayed route per outlet contribution. */
(() => {
  'use strict';
  const stormLength = 30;
  const duration = 80;
  const blockArea = 1000;
  const original = ['roof', 'roof', 'plant', 'roof', 'roof', 'porous'];
  const gardens = ['roof', 'porous', 'plant', 'roof', 'garden', 'garden'];
  // Volume in m³ per parcel. The infiltration limits and storage are illustrative.
  const cover = {
    roof:   { capacity: .6, infiltration: 0,    release: .57 },
    plant:  { capacity: 3,  infiltration: .52,  release: .17 },
    porous: { capacity: 5,  infiltration: .34,  release: .15 },
    garden: { capacity: 9,  infiltration: .47,  release: .08 }
  };
  const delays = [10, 8, 6, 9, 6, 4];
  const stormWeights = Array.from({ length: stormLength }, (_, i) => 1 - Math.abs((i + .5) / 15 - 1));
  const weightSum = stormWeights.reduce((a, b) => a + b, 0);
  const empty = () => Array(duration + 1).fill(0);

  function simulate(types, depth) {
    const rain = empty(), flow = empty();
    const tiles = types.map(type => ({ rules: cover[type], water: 0, outgoing: empty(), storage: empty(), soaking: empty() }));
    const snapshots = [[0, 0, 0, 0, 0]];
    let fallen = 0, soaked = 0, enRoute = 0, discharged = 0;
    let peak = 0, peakTime = 0;
    for (let t = 1; t <= duration; t++) {
      rain[t] = depth * (stormWeights[t - 1] || 0) / weightSum * blockArea / 1000;
      fallen += rain[t] * types.length;
      let stored = 0;
      tiles.forEach((tile, i) => {
        const { capacity, infiltration, release } = tile.rules;
        tile.water += rain[t];
        const absorbed = Math.min(infiltration, tile.water);
        tile.water -= absorbed;
        soaked += absorbed;
        const spill = Math.max(0, tile.water - capacity);
        tile.water -= spill;
        const drain = tile.water * release;
        tile.water -= drain;
        stored += tile.water;
        tile.storage[t] = tile.water;
        tile.soaking[t] = absorbed;
        tile.outgoing[t] = spill + drain;
        enRoute += tile.outgoing[t];
        // The model uses the same travel delays for A and B, including after edits.
        flow[t] += tile.outgoing[t - delays[i]] || 0;
      });
      enRoute -= flow[t];
      discharged += flow[t];
      snapshots.push([fallen, soaked, stored, Math.max(0, enRoute), discharged]);
      if (flow[t] > peak) { peak = flow[t]; peakTime = t; }
    }
    return { rain, flow, tiles, snapshots, peak, peakTime };
  }

  window.UrbanRainModel = { stormLength, duration, blockArea, original, gardens, cover, delays, simulate };
})();
