// Paint the same park twice so a movable divider can compare the two exposures.
function drawPark(g, width, height, edited) {
  const x = fraction => width * fraction;
  const y = fraction => height * fraction;
  const unit = Math.min(height, width * .9);

  function oval(fill, cx, cy, rx, ry = rx) {
    g.fillStyle = fill;
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  }

  const sky = g.createLinearGradient(0, 0, 0, y(.53));
  sky.addColorStop(0, '#75b6ef');
  sky.addColorStop(1, '#dceefa');
  g.fillStyle = sky;
  g.fillRect(0, 0, width, y(.54));

  const grass = g.createLinearGradient(0, y(.53), 0, height);
  grass.addColorStop(0, '#a3ce7a');
  grass.addColorStop(1, '#76ae72');
  g.fillStyle = grass;
  g.fillRect(0, y(.53), width, y(.47));
  oval('#ffd84d', x(.10), y(.12), unit * .062);

  function cloud(cx, cy, radius) {
    [[0, 0, 1], [-.9, .25, .7], [.9, .25, .75], [.4, -.35, .7]].forEach(([dx, dy, r]) =>
      oval('#fffdf8', cx + dx * radius, cy + dy * radius, r * radius, r * radius * .65)
    );
  }
  cloud(x(.38), y(.15), unit * .047);
  cloud(x(.62), y(edited ? .15 : .19), unit * (edited ? .047 : .032));
  cloud(x(.86), y(.24), unit * .035);

  oval('#d1e2a4', x(.27), y(.80), x(.23), y(.132));
  oval('#4f86ad', x(.27), y(.79), x(.21), y(.113));

  function tree(cx, cy, size, dir, reflected = false) {
    oval('#3f6846', cx + dir * size * 1.02, cy + size * .05, size * .96, size * .15);
    g.fillStyle = '#775131';
    g.fillRect(cx - size * .075, cy - size * .9, size * .15, size * .9);
    oval('#306f4e', cx, cy - size * 1.00, size * .47);
    oval('#43845b', cx - size * .13, cy - size * 1.12, size * .36);
    if (reflected) {
      g.save();
      g.globalAlpha = .55;
      g.fillStyle = '#715945';
      g.fillRect(cx - size * .07, cy + size * .07, size * .14, size * .54);
      oval('#366f66', cx, cy + size * .70, size * .37, size * .23);
      g.restore();
    }
  }

  tree(x(.1), y(.59), unit * .175, 1);
  tree(x(.22), y(.68), unit * .12, 1, true);
  tree(x(.87), y(.61), unit * .20, 1);
  tree(x(.71), y(.68), unit * .155, edited ? -1 : 1);

  function person(cx, cy, size, coat, hasShadow) {
    if (hasShadow) oval('#3f6846', cx + size * .49, cy + size * .02, size * .53, size * .10);
    g.fillStyle = coat;
    g.fillRect(cx - size * .13, cy - size * .7, size * .26, size * .42);
    g.fillStyle = '#273849';
    g.fillRect(cx - size * .12, cy - size * .3, size * .09, size * .3);
    g.fillRect(cx + size * .03, cy - size * .3, size * .09, size * .3);
    oval('#f2c79b', cx, cy - size * .82, size * .13);
  }

  person(x(.61), y(.88), unit * .21, '#a63749', true);
  person(x(.81), y(.80), unit * .22, '#654392', true);
  person(x(.51), y(.63), unit * .17, '#f5ca3f', !edited);

  function swan(cx, cy, direction, fill) {
    oval(fill, cx, cy, unit * .036, unit * .019);
    const neck = cx - unit * .026;
    const head = cy - direction * unit * .040;
    oval(fill, neck, head, unit * .012);
    g.strokeStyle = fill;
    g.lineWidth = unit * .008;
    g.beginPath();
    g.moveTo(cx - unit * .017, cy);
    g.quadraticCurveTo(cx - unit * .052, head, neck, head);
    g.stroke();
  }
  if (!edited) swan(x(.32), y(.833), -1, '#9ac4d6');
  swan(x(.32), y(.77), 1, '#fffdf8');
}
