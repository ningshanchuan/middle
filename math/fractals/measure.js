import { $, animation, background, path, playState, reduced, rng, surface, words } from './core.js?v=15';
import { branchSegments, drawSierpinski, koch, line } from './geometry.js?v=15';

const coastTurn = (level, index) => ((Math.imul(index + 7, 17431) ^ (index >>> 1) ^ (level * 59)) & 4) ? 1 : -1;
const modelCoast = depth => koch([[.07,.50],[.93,.50]], depth, coastTurn);

export function setupMeasure() {
  setupApplications();
}

function coastPicture(scene, level, rulers) {
  const { g, w, h } = scene;
  const project = ([x, y]) => [x * w, h / 2 + (y - .5) * w];
  const shore = modelCoast(rulers ? 6 : level).map(project);
  const sea = g.createLinearGradient(0, 0, 0, h);
  sea.addColorStop(0, '#18323d');
  sea.addColorStop(1, '#0a2132');
  g.fillStyle = sea;
  g.fillRect(0, 0, w, h);
  const [left, y] = shore[0], [right] = shore.at(-1);
  const fill = g.createLinearGradient(0, 0, 0, h);
  fill.addColorStop(0, '#447b69');
  fill.addColorStop(.8, '#244b4b');
  path(g, [[0,0],[w,0],[w,y],[right,y],...shore.slice().reverse(),[left,y],[0,y]], true);
  g.fillStyle = fill;
  g.fill();
  const extended = [[0,y], ...shore, [w,y]];
  line(g, extended, '#b0dfb9', 1.35);
  if (rulers) {
    const route = modelCoast(level).map(project);
    line(g, route, '#f9d18d', level < 4 ? 2.6 : 1.5);
    const dot = Math.max(.7, 4 - .58 * level);
    g.fillStyle = '#fff2cb';
    for (const [px,py] of route) {
      g.beginPath(); g.arc(px,py,dot,0,Math.PI * 2); g.fill();
    }
  }
}
function setupApplications() {
  const timers = [];
  function play(on){
    for (const timer of timers) timer.playing = on;
    playState($('usesPlay'),on,words('Play comparisons','播放对照'),words('Pause comparisons','暂停对照'));
  }
  $('usesPlay').onclick = () => play(!timers[0].playing);
  reduced.addEventListener('change', () => play(false));
  document.querySelectorAll('[data-use]').forEach(button => {
    const type = button.dataset.use;
    const scene = surface('use-' + type + '-view');
    function draw(on) {
      const {g,w,h} = scene;
      if (type === 'coast') { coastPicture(scene, on ? 5 : 2, false); return; }
      background(scene, '#284950', '#0c1d2b');
      if (type === 'antenna') {
        g.fillStyle = on ? '#ffd09a' : '#9ce2c4';
        drawSierpinski(g, w / 2, 16, 132, on ? 5 : 2);
        line(g, [[w / 2, 130], [w / 2, 144]], '#e4f4c7', 2);
      } else if (type === 'lungs') {
        line(g, [[w / 2, 16],[w / 2, 41]], '#f5a996', 5);
        for (const sign of [-1, 1]) {
          const branches = branchSegments(on ? 8 : 5, .56, .72, [w / 2, 41], Math.PI / 2 + sign * .75, 34);
          for (const {a,b,level} of branches) line(g, [a,b], level <= 3 ? '#ffb49f' : '#e8c9bd', Math.max(1, 5 / level));
        }
      } else {
        const random = rng(9123);
        for (let ridge = 0; ridge < 4; ridge++) {
          let points = [[0,73 + ridge * 15],[w*.31,37 + ridge*20],[w*.58,65 + ridge*18],[w*.81,35 + ridge*25],[w,72 + ridge*18]];
          for (let level = 0; level < (on ? 6 : 2); level++) {
            points = points.flatMap(([x,y], i) => i === points.length - 1 ? [[x,y]] :
              [[x,y], [(x + points[i+1][0]) / 2,(y + points[i+1][1]) / 2 + (random() - .56) * 52 * .53 ** level]]);
          }
          path(g, [...points,[w,h],[0,h]], true);
          g.fillStyle = ['#65818f','#52777d','#396472','#254958'][ridge]; g.fill();
          line(g, points, ['#bfa8bd','#9bbeb4','#73b1a9','#6ea49d'][ridge], 1.1);
        }
      }
    }
    draw(false);
    let elapsed = 0;
    timers.push(animation(scene.canvas, dt => {
      elapsed += dt;
      if (elapsed >= 3300) { elapsed = 0; toggle(); }
    }));
    button.addEventListener('click', () => { play(false); toggle(); });
    function toggle() {
      const on = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(on));
      draw(on);
    }
  });
  play(!reduced.matches);
}
