(() => {
  const size = 16;
  const limit = 12;
  const initial = Object.freeze([8, 8]);
  const stripedCrossers = offspring => Math.round(offspring / 4);

  function next([west, east], connected) {
    // A missing variant can return through gene flow. This model has no mutation.
    const westYoung = west > 0 && west < size ? Math.min(size, west + 2) : west;
    const eastYoung = east > 0 && east < size ? Math.max(0, east - 2) : east;
    if (!connected) return [westYoung, eastYoung];

    // Exchange four of the sixteen offspring from each bank.
    const westStripedTravelers = stripedCrossers(westYoung);
    const eastStripedTravelers = stripedCrossers(eastYoung);
    const traded = westStripedTravelers - eastStripedTravelers;
    return [westYoung - traded, eastYoung + traded];
  }

  function replay(connected) {
    const frames = [initial];
    for (let generation = 1; generation <= limit; generation++) {
      frames.push(next(frames[generation - 1], connected));
    }
    return frames;
  }

  window.RiverModel = { size, limit, initial, next, replay, stripedCrossers };
})();
