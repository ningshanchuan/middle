(function () {
  'use strict';

  const sunnyDay = Object.freeze([24, 25, 34, 33, 26, 27, 32, 34, 34, 33, 30, 27, 25]);

  function createRun({ mode, fault, profile = sunnyDay }) {
    return {
      mode, fault, profile, minute: -1, cooling: 0, fan: false,
      repaired: false, lastAttempt: -Infinity, frames: [], messages: []
    };
  }

  function step(run, { threshold, interval }) {
    if (run.minute + 1 >= run.profile.length) return;
    const minute = ++run.minute;
    const ambient = run.profile[minute];
    // The fan command from the previous minute affects this minute's air.
    run.cooling = run.fan ? Math.min(6, run.cooling + 2) : Math.max(0, run.cooling - 1);
    const air = ambient - run.cooling;
    const fault = minute >= 5 && !run.repaired ? run.fault : 'none';
    let message = null;

    if (minute - run.lastAttempt >= interval) {
      run.lastAttempt = minute;
      const reading = fault === 'sensor' ? null : air;
      run.fan = reading !== null && reading >= threshold;
      const route = reading === null ? 'noReading' : run.mode === 'local' ? 'localOnly' :
        fault === 'gateway' ? 'noRelay' : 'delivered';
      message = { minute, reading, route, fan: run.fan, threshold };
      run.messages.push(message);
    }

    const frame = { minute, ambient, air, fan: run.fan, message };
    run.frames.push(frame);
    return frame;
  }

  window.GreenhouseModel = { createRun, step, sunnyDay };
})();
