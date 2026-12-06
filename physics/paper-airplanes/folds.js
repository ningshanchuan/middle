/* Original diagrams based on the linked folding sequences. All paths share a paper coordinate system. */
window.PaperFolds = (() => {
  const pair = (en, zh) => ({ en, zh });
  const rect = 'M0 0H140V198H0Z';
  const roof = 'M70 0L140 70V198H0V70Z';
  const dart = 'M70 0L140 169V198H0V169Z';
  const locked = 'M42 70H98L140 143V198H0V143Z';
  const rollTop = 57.75;
  const rollSide = rollTop + 70;
  const rolled = `M70 ${rollTop}L140 ${rollSide}V198H0V${rollSide}Z`;
  const center = 'M70 0V198';
  const crease = (d) => `<path class="paper-crease" d="${d}"/>`;
  const shape = (d, className = 'paper-wing') => `<path class="${className}" d="${d}"/>`;
  const sheet = (edge, lines = '', flaps = '') => shape(edge) + (flaps && shape(flaps, 'paper-wing2')) + (lines && crease(lines));
  const half = (top, side, noseWidth) => sheet(`M70 ${top}H${70 + noseWidth}L140 ${side}V198H70Z`,
    `M74 ${top + 19}V195`);
  function noseView(top, side, noseWidth, tiplets) {
    const left = 70 - noseWidth, right = 70 + noseWidth;
    const tips = tiplets ? `M5 ${side - 5}L9 196M135 ${side - 5}L131 196` : '';
    return sheet(`M${left} ${top}H${right}L140 ${side}L136 198L70 192L4 198L0 ${side}Z`,
      `M70 ${top}V192${tips}`, `M70 ${top}H${right}L140 ${side}L136 198L70 192Z`);
  }
  const arrow = d => `<path class="fold-arrow" marker-end="url(#ID)" d="${d}"/>`;
  const stage = (say, before, after, line, motion, flaps = []) => ({ say, before, after, line, motion, flaps });
  const flap = (path, x, y, vx, vy) => ({ path, x, y, angle: Math.atan2(vy - y, vx - x) * 180 / Math.PI });
  const centerFold = stage(pair('Use A4 or US Letter, short edge up. Match the long edges, then unfold.', '把 A4 或美式信纸竖放，长边对齐折出中线，再展开。'),
    sheet(rect), sheet(rect, center), center, ['M18 115Q69 79 120 115'], [flap('M0 0H70V198H0Z',70,0,70,198)]);
  const corners = stage(pair('Bring both top corners to the center crease.', '把上面两个角分别折到中线上。'),
    sheet(rect, center), sheet(roof, center, 'M70 0L0 70H70ZM70 0L140 70H70Z'), 'M70 0L0 70M70 0L140 70',
    ['M11 9Q17 45 62 68','M129 9Q123 45 78 68'],
    [flap('M0 0H70L0 70Z',70,0,0,70),flap('M140 0H70L140 70Z',70,0,140,70)]);
  const dartEdges = stage(pair('Fold the two slanted edges inward until they meet the center crease.', '把两条斜边往里折，分别对齐中线。'),
    corners.after, sheet(dart, center, 'M70 0L0 169L70 99ZM70 0L140 169L70 99Z'),
    'M70 0L0 169M70 0L140 169', ['M20 71Q34 89 61 97','M120 71Q106 89 79 97'],
    [flap('M0 70L70 0L0 169Z',70,0,0,169),flap('M140 70L70 0L140 169Z',70,0,140,169)]);
  const close = (before, top, side, instruction, noseWidth = 0) => stage(instruction, before,
    half(top, side, noseWidth), `M70 ${top}V198`, ['M15 150Q70 118 118 144'],
    [flap(`M70 ${top}H${70 - noseWidth}L0 ${side}V198H70Z`,70,top,70,198)]);
  function wings(before, top, side, instruction, { gap, noseWidth = 0, tiplets = false }) {
    const x = 70 + gap;
    const y = top + Math.max(0, (gap - noseWidth) / (70 - noseWidth)) * (side - top);
    return stage(instruction, before, noseView(top, side, noseWidth, tiplets),
      `M${x} ${y}V198`, ['M127 169Q110 140 73 155'],
      [flap(`M${x} ${y}H${Math.max(x,70 + noseWidth)}L140 ${side}V198H${x}Z`,x,y,x,198)]);
  }
  const gliderNose = stage(pair('Fold the top point down along the base of the triangle.', '沿三角形底边，把顶尖向下折。'),
    corners.after, sheet('M0 70H140V198H0Z', 'M70 70V198', 'M0 70H140L70 140Z'), 'M0 70H140',
    ['M70 13C52 41 52 112 69 132'], [flap('M70 0L140 70H0Z',0,70,140,70)]);
  const gliderFlaps = 'M0 143L63 106L42 70ZM140 143L77 106L98 70Z';
  const gliderCorners = stage(pair('Fold both corners in. Keep the nose blunt and leave the small triangle showing.', '把两角向里折，让机头保持平直，下面露出一个小三角。'),
    gliderNose.after, sheet(locked, 'M70 70V198', gliderFlaps + 'M52 120H88L70 140Z'),
    'M42 70L0 143M98 70L140 143', ['M10 75Q21 99 60 104','M130 75Q119 99 80 104'],
    [flap('M0 70H42L0 143Z',42,70,0,143),flap('M140 70H98L140 143Z',98,70,140,143)]);
  const gliderTab = stage(pair('Fold the little tip up over both flaps. It locks them in place.', '把露出来的小尖角向上折，压住两片折页。'),
    gliderCorners.after, sheet(locked, 'M70 70V198', gliderFlaps + 'M52 120H88L70 100Z'),
    'M52 120H88', ['M72 138Q91 119 75 104'], [flap('M52 120H88L70 140Z',52,120,88,120)]);
  const band = (top, depth) => sheet(`M0 ${top}H140V198H0Z`, `M70 ${top}V198`,
    depth ? `M0 ${top}H140V${top + depth}H0Z` : '');
  const rollBand = (top, depth, instruction) => stage(instruction, band(top, top ? depth * 2 : 0),
    band(top + depth, depth), `M0 ${top + depth}H140`, [`M72 ${top + 6}Q96 ${top + depth} 74 ${top + 2 * depth - 3}`],
    [flap(`M0 ${top}H140V${top + depth}H0Z`,0,top + depth,140,top + depth)]);
  const rollCorners = stage(pair('Fold the top corners away from you so they meet on the back center line.', '把上面两角往背面折，在背面的中线上对齐。'),
    band(rollTop, 8.25), sheet(rolled, `M70 ${rollTop}V198M62 66H78`), `M70 ${rollTop}L0 ${rollSide}M70 ${rollTop}L140 ${rollSide}`,
    ['M14 70Q31 99 59 121','M126 70Q109 99 81 121'],
    [flap(`M0 ${rollTop}H70L0 ${rollSide}Z`,70,rollTop,0,rollSide),
      flap(`M140 ${rollTop}H70L140 ${rollSide}Z`,70,rollTop,140,rollSide)]);
  const dartClosed = close(dartEdges.after, 0, 169, pair('Fold in half along the center crease. Keep the layered folds outside.', '沿中线对折，让叠好的纸层留在外侧。'));
  const gliderClosed = close(gliderTab.after, 70, 143, pair('Fold the plane in half away from you. Keep the small lock tab outside.', '沿中线向后对折，让压住折页的小三角露在外侧。'), 28);
  const rollClosed = close(rollCorners.after, rollTop, rollSide, pair('Fold the two halves together toward you along the center crease.', '沿中线把两侧朝自己合拢。'));
  const designs = [
    {
      name:pair('Dart','尖头飞镖'), href:'https://www.foldnfly.com/1.html', video:'gZQI1Z_viNg',
      icon:'M3 17L41 3L29 30L20 20L14 25L14 19Z M14 19L41 3L20 20',
      steps:[centerFold,corners,dartEdges,dartClosed,wings(dartClosed.after,0,169,
        pair('Fold each wing down toward the bottom edge. Open both wings evenly.','把两侧机翼分别折向机身底边，再对称展开。'),{ gap:10 })]
    },
    {
      name:pair('Wide glider','宽翼滑翔机'), href:'https://www.foldnfly.com/2.html', video:'QbDUiGmxQIQ',
      icon:'M4 22L33 4L42 8L41 23L32 28L19 24L13 29L14 23Z M14 23L32 9L19 24',
      steps:[centerFold,corners,gliderNose,gliderCorners,gliderTab,gliderClosed,wings(gliderClosed.after,70,143,
        pair('Fold down two wide wings. Open them to the same angle.','向下折出两片宽机翼，再把它们展开到同样的角度。'),{ gap:10, noseWidth:28 })]
    },
    {
      name:pair('Long-distance','远程机'), href:'https://www.foldnfly.com/6.html', video:'9BmrfQqrXkg',
      icon:'M3 20L30 5L42 8L34 26L20 22L13 27L13 21Z M13 21L35 9L20 22',
      steps:[centerFold,rollBand(0,33,pair('Fold the top edge down about 5 cm, or 2 inches.','把顶边向下折约 5 厘米，也就是 2 英寸左右。')),
        rollBand(33,16.5,pair('Fold the top half of the band down over its bottom half.','把折带的上半段再向下对折。')),
        rollBand(49.5,8.25,pair('Halve the band one more time to make a thicker nose.','把折带再对折一次，让机头厚一点。')),
        rollCorners,rollClosed,wings(rollClosed.after,rollTop,rollSide,
          pair('Fold both wings down, leaving a 1.5 cm body. Bend the wingtips slightly up.','向下折出两翼，留下约 1.5 厘米高的机身。把翼尖略微上折。'),{ gap:10, tiplets:true })]
    }
  ];
  function diagram(step, id, printing = false) {
    const overlays = step.flaps.map(({ path, x, y, angle }) => printing ? shape(path, 'fold-ghost') :
      `<g transform="translate(${x} ${y}) rotate(${angle})"><g class="fold-swing">
        <path class="fold-ghost" transform="rotate(${-angle}) translate(${-x} ${-y})" d="${path}"/>
      </g></g>`).join('');
    const before = step.before + overlays +
      `<path class="fold-line" d="${step.line}"/>` + step.motion.map(d => arrow(d)).join('').replaceAll('#ID', '#' + id);
    return `<svg viewBox="0 0 350 238" aria-hidden="true" focusable="false">
      <defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path fill="var(--field-accent)" d="M0 0L10 5L0 10Z"/></marker></defs>
      <g transform="translate(14 20)">${before}</g>
      <path d="M165 117h20m-7-5l7 5l-7 5" class="paper-crease"/>
      <g transform="translate(196 20)"><g ${printing ? '' : 'class="fold-preview"'}>${step.after}</g></g>
    </svg>`;
  }
  const icon = design => `<svg viewBox="0 0 45 34" aria-hidden="true" focusable="false"><path d="${design.icon}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
  return { designs, diagram, icon };
})();
