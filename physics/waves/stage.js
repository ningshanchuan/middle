import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
const App = window.WV, V = THREE.Vector3, TAU = Math.PI * 2;
// The shared stage requests up to 2x. Limit only this renderer's backing store.
class WaveRenderer extends THREE.WebGLRenderer {
  constructor(options){
    super(options);
    const size=this.setDrawingBufferSize.bind(this);
    this.setDrawingBufferSize=(w,h,d)=>size(w,h,Math.min(1.5,d));
  }
}
const ctx = Lab3D.stage('#stage', { THREE:{...THREE,WebGLRenderer:WaveRenderer}, OrbitControls, renderOnDemand:true, camera:[0, 1.8, 22], target:[0, -1.3, 0], minDistance:5, maxDistance:50 });
const { scene } = ctx;
const X0 = -10, LEN = 20, Y = new V(0, 1, 0);
let mode = App.mode;

/* ---------- materials ---------- */
const M = {
  bead:ctx.mat('#4f8ff0'), tag:ctx.mat('#e5484d'), src:ctx.mat('#9b6bff'), crest:ctx.mat('#e5484d'), trough:ctx.mat('#3b82f6'),
  amp:ctx.mat('#f59e0b'), wl:ctx.mat('#2fb36d'), rest:ctx.mat('#94a3b8', .7), ring:ctx.mat('#8aa0c8', 1, { metalness:.4 }),
  comp:ctx.mat('#ef4444', .22, { depthWrite:false }), rare:ctx.mat('#3b82f6', .16, { depthWrite:false }), post:ctx.mat('#6b7a90'),
  water:new THREE.MeshPhysicalMaterial({ color:'#3d8bfd', roughness:.25, metalness:.05, clearcoat:.6, side:THREE.DoubleSide }), ball:ctx.mat('#f5c518'), dir:ctx.mat('#14213d', .55)
};
const KEYMATS = { source:[M.src], medium:[M.tag, M.ball], crest:[M.crest], trough:[M.trough], amplitude:[M.amp], wavelength:[M.wl], equilibrium:[M.rest], compression:[M.comp], rarefaction:[M.rare] };
const cyl = (r, mat) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 12), mat);
function bracket(){ const g = new THREE.Group(), bar = cyl(.05, M.wl); bar.rotation.z = Math.PI / 2; g.add(bar);
  const a = cyl(.05, M.wl), b = cyl(.05, M.wl); a.scale.y = b.scale.y = .5; g.add(a, b); g.userData = { bar, a, b };
  g.setLen = L => { bar.scale.y = L; a.position.x = -L / 2; b.position.x = L / 2; }; ctx.pickable(g, 'wavelength'); return g; }
function dirArrow(parent, y){ const g = new THREE.Group(), s = cyl(.06, M.dir); s.rotation.z = Math.PI / 2; s.scale.y = 3; g.add(s);
  const h = new THREE.Mesh(new THREE.ConeGeometry(.2, .45, 14), M.dir); h.rotation.z = -Math.PI / 2; h.position.x = 1.7; g.add(h); g.position.set(6.5, y, -1.2); parent.add(g); return g; }

/* ---------- ROPE (transverse) ---------- */
const ropeG = new THREE.Group(); scene.add(ropeG);
const NB = 121, TAG = 72, beads = new THREE.InstancedMesh(new THREE.SphereGeometry(.16, 12, 10), M.bead, NB); ropeG.add(beads); ctx.pickable(beads, 'medium');
const tag = new THREE.Mesh(new THREE.SphereGeometry(.27, 18, 14), M.tag); ropeG.add(tag); ctx.pickable(tag, 'medium');
const guide = cyl(.04, ctx.mat('#e5484d', .3, { depthWrite:false })); ropeG.add(guide);
const rest = cyl(.03, M.rest); rest.rotation.z = Math.PI / 2; rest.scale.y = LEN; ropeG.add(rest);
const restHit = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, LEN, 8), new THREE.MeshBasicMaterial({ transparent:true, opacity:0, depthWrite:false })); restHit.rotation.z = Math.PI / 2; ropeG.add(restHit); ctx.pickable(restHit, 'equilibrium'); ctx.pickable(rest, 'equilibrium');
const hand = new THREE.Mesh(new THREE.BoxGeometry(.35, 1.1, 1.1), M.src); ropeG.add(hand); ctx.pickable(hand, 'source');
const handBar = cyl(.08, M.post); handBar.position.set(X0 - .45, 0, 0); handBar.scale.y = 4.2; ropeG.add(handBar);
const clamp = new THREE.Mesh(new THREE.BoxGeometry(.4, 4, 1.2), M.post); clamp.position.set(-X0 + .35, 0, 0); ropeG.add(clamp);
const crest = new THREE.Mesh(new THREE.ConeGeometry(.24, .5, 16), M.crest); crest.rotation.x = Math.PI; ropeG.add(crest); ctx.pickable(crest, 'crest');
const trough = new THREE.Mesh(new THREE.ConeGeometry(.24, .5, 16), M.trough); ropeG.add(trough); ctx.pickable(trough, 'trough');
const ampG = new THREE.Group(), ampS = cyl(.06, M.amp), ampH1 = new THREE.Mesh(new THREE.ConeGeometry(.15, .3, 12), M.amp), ampH2 = ampH1.clone(); ampH2.rotation.x = Math.PI;
ampG.add(ampS, ampH1, ampH2); ropeG.add(ampG); ctx.pickable(ampG, 'amplitude');
const wlRope = bracket(); ropeG.add(wlRope);
dirArrow(ropeG, 3.2);

/* ---------- SLINKY (longitudinal) ---------- */
const slG = new THREE.Group(); scene.add(slG); slG.visible = false;
const NR = 80, TAGR = 46, rings = new THREE.InstancedMesh(new THREE.TorusGeometry(.6, .05, 8, 28), M.ring, NR); slG.add(rings); ctx.pickable(rings, 'medium');
const tagRing = new THREE.Mesh(new THREE.TorusGeometry(.62, .085, 10, 28), M.tag); tagRing.rotation.y = Math.PI / 2; slG.add(tagRing); ctx.pickable(tagRing, 'medium');
const compZ = new THREE.Mesh(new THREE.CylinderGeometry(.85, .85, 1, 24), M.comp); compZ.rotation.z = Math.PI / 2; slG.add(compZ); ctx.pickable(compZ, 'compression');
const rareZ = new THREE.Mesh(new THREE.CylinderGeometry(.85, .85, 1, 24), M.rare); rareZ.rotation.z = Math.PI / 2; slG.add(rareZ); ctx.pickable(rareZ, 'rarefaction');
const plate = new THREE.Mesh(new THREE.BoxGeometry(.18, 1.7, 1.7), M.src); slG.add(plate); ctx.pickable(plate, 'source');
const wlSl = bracket(); slG.add(wlSl);
dirArrow(slG, 2.4);
const qRing = new THREE.Quaternion().setFromAxisAngle(Y, Math.PI / 2);

/* ---------- WATER (ripples) ---------- */
const waG = new THREE.Group(); scene.add(waG); waG.visible = false;
const wGeo = new THREE.PlaneGeometry(24, 24, 96, 96), water = new THREE.Mesh(wGeo, M.water); water.rotation.x = -Math.PI / 2; waG.add(water); ctx.pickable(water, 'medium');
const drop = new THREE.Mesh(new THREE.SphereGeometry(.35, 18, 14), M.src); waG.add(drop); ctx.pickable(drop, 'source');
const ball = new THREE.Mesh(new THREE.SphereGeometry(.45, 20, 16), M.ball); waG.add(ball); ctx.pickable(ball, 'medium');
const wlWa = bracket(); waG.add(wlWa);
const BALL = new V(-5.5, 0, 3.5);

/* ---------- labels ---------- */
const LB = [
  [ctx.label(PARTS.crest.name, crest, { offset:[0, .7, 0] }), 'rope'], [ctx.label(PARTS.trough.name, trough, { offset:[0, -.7, 0] }), 'rope'],
  [ctx.label({en:'Amplitude A',zh:'振幅 A'}, ampG, { offset:[.9, 0, 0] }), 'rope'], [ctx.label({en:'Wavelength λ',zh:'波长 λ'}, wlRope, { offset:[0, .45, 0] }), 'rope'],
  [ctx.label(PARTS.equilibrium.name, new V(8.4, -.35, 0)), 'rope'], [ctx.label({en:'Wave & energy travel →',zh:'波和能量向右传播 →'}, new V(7, 3.75, -1.2)), 'rope'],
  [ctx.label({en:'↕ moves up & down only',zh:'↕ 只上下运动'}, tag, { offset:[2.8, 0, 0] }), 'rope'],
  [ctx.label(PARTS.compression.name, compZ, { offset:[0, 1.25, 0] }), 'slinky'], [ctx.label(PARTS.rarefaction.name, rareZ, { offset:[0, -1.25, 0] }), 'slinky'],
  [ctx.label({en:'Wavelength λ',zh:'波长 λ'}, wlSl, { offset:[0, .45, 0] }), 'slinky'], [ctx.label({en:'Wave & energy travel →',zh:'波和能量向右传播 →'}, new V(7, 2.95, -1.2)), 'slinky'],
  [ctx.label({en:'↔ moves back & forth only',zh:'↔ 只前后运动'}, tagRing, { offset:[0, 1.2, 0] }), 'slinky'],
  [ctx.label({en:'Floating ball: only bobs up & down',zh:'漂浮的小球：只上下起伏'}, ball, { offset:[0, 1, 0] }), 'water'], [ctx.label({en:'Source',zh:'波源'}, drop, { offset:[0, .9, 0] }), 'water'],
  [ctx.label({en:'Wavelength λ',zh:'波长 λ'}, wlWa, { offset:[0, .45, 0] }), 'water']
];
LB.forEach(([label],index)=>{if([0,1,7,8,13].includes(index))label.el.classList.add('keyLabel')});
let labelsOn = true;
function applyLabels(){ Lab.$('#labelBtn').setAttribute('aria-pressed',labelsOn); LB.forEach(([L, m]) => L.visible = labelsOn && m === mode); }
Lab.$('#labelBtn').onclick = () => { labelsOn = !labelsOn; Lab.$('#labelBtn').classList.toggle('on', labelsOn); applyLabels(); ctx.invalidate(); };

/* ---------- modes, focus, controls ---------- */
const HOMES = { rope:[[0, 1.8, 22], [0, -1.3, 0]], slinky:[[0, 3, 21.5], [0, -1, 0]], water:[[0, 13, 19], [0, 0, 0]] };
function setMode(m){ mode = m; ropeG.visible = m === 'rope'; slG.visible = m === 'slinky'; waG.visible = m === 'water'; applyLabels(); ctx.flyToPose(...HOMES[m]); }
const tmp = new V();
function focus(k){
  if (!k) return ctx.flyToPose(...HOMES[mode]);
  const obj = { crest, trough, amplitude:ampG, wavelength:mode === 'rope' ? wlRope : mode === 'slinky' ? wlSl : wlWa, medium:mode === 'rope' ? tag : mode === 'slinky' ? tagRing : ball,
    source:mode === 'rope' ? hand : mode === 'slinky' ? plate : drop, compression:compZ, rarefaction:rareZ }[k];
  if (!obj) return ctx.flyToPose(...HOMES[mode]);
  obj.getWorldPosition(tmp); ctx.flyTo(tmp, k === 'wavelength' ? 15 : 11);
}
ctx.hoverText(k => Lab.L(PARTS[k].name));
ctx.onPick(k => { if (k !== App.sel) App.select(k, true); });
Lab.$('#homeBtn').onclick = () => { App.select('medium', true); ctx.flyToPose(...HOMES[mode]); };

/* ---------- per-frame ---------- */
const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), one = new V(1, 1, 1);
const wrap = x => ((x % TAU) + TAU) % TAU;
function draw(ph) {
  const P = App.P, k = TAU / P.lam;
  const firstAt = (phase, from) => X0 + from + wrap(phase + ph - k * from) / k;   // first x ≥ X0+from where k(x−X0) − ph ≡ phase
  if (mode === 'rope'){
    for (let i = 0; i < NB; i++){ const x = X0 + i * LEN / (NB - 1); m4.compose(tmp.set(x, P.A * Math.sin(k * (x - X0) - ph), 0), q0, one); beads.setMatrixAt(i, m4); }
    beads.instanceMatrix.needsUpdate = true;
    const xt = X0 + TAG * LEN / (NB - 1); tag.position.set(xt, P.A * Math.sin(k * (xt - X0) - ph), 0); guide.position.set(xt, 0, 0); guide.scale.y = 2 * P.A + .4;
    hand.position.set(X0 - .2, P.A * Math.sin(-ph), 0);
    const xc = firstAt(Math.PI / 2, 3), xtr = xc + P.lam / 2;
    crest.position.set(xc, P.A + .5, 0); trough.position.set(xtr, -P.A - .5, 0);
    ampS.scale.y = Math.max(.05, P.A - .3); ampS.position.y = P.A / 2; ampH1.position.y = P.A - .15; ampH2.position.y = .15; ampG.position.set(xc, 0, .6);
    wlRope.setLen(P.lam); wlRope.position.set(xc + P.lam / 2, P.A + 1.15, 0);
  } else if (mode === 'slinky'){
    const Al = Math.min(P.A * .5, .7 / k);
    for (let i = 0; i < NR; i++){ const x0 = X0 + i * LEN / (NR - 1), x = x0 + Al * Math.sin(k * (x0 - X0) - ph); m4.compose(tmp.set(x, 0, 0), qRing, one); rings.setMatrixAt(i, m4); if (i === TAGR) tagRing.position.set(x, 0, 0); }
    rings.instanceMatrix.needsUpdate = true;
    plate.position.set(X0 - .45 + Al * Math.sin(-ph), 0, 0);
    const xc = firstAt(Math.PI, 3); let xr = xc + P.lam / 2; if (xr > -X0 - .5) xr -= P.lam;
    compZ.position.set(xc, 0, 0); compZ.scale.y = P.lam / 4; rareZ.position.set(xr, 0, 0); rareZ.scale.y = P.lam / 4;
    wlSl.setLen(P.lam); wlSl.position.set(xc + P.lam / 2, 1.25, 0);
  } else {
    const Aw = P.A * .45, pos = wGeo.attributes.position.array;
    for (let i = 0; i < pos.length; i += 3){ const r = Math.hypot(pos[i], pos[i + 1]); pos[i + 2] = Aw * Math.sin(k * r - ph) / Math.sqrt(1 + r * .25); }
    wGeo.attributes.position.needsUpdate = true; wGeo.computeVertexNormals();
    drop.position.set(0, Aw * Math.sin(-ph) + .35, 0);
    const rb = Math.hypot(BALL.x, BALL.z); ball.position.set(BALL.x, Aw * Math.sin(k * rb - ph) / Math.sqrt(1 + rb * .25) + .3, BALL.z);
    const rc = 2 + wrap(Math.PI / 2 + ph - k * 2) / k;
    wlWa.setLen(P.lam); wlWa.position.set(rc + P.lam / 2, Aw + .9, -1.5);
  }
  // highlight
  const sel = App.sel;
  for (const key in KEYMATS) for (const m of KEYMATS[key]) m.emissive.set(m.color).multiplyScalar(sel === key ? .32 : 0);
  ctx.invalidate();
}
const cv=ctx.renderer.domElement;
cv.tabIndex=0;
Lab.onLang(()=>{cv.ariaLabel=Lab.L({en:'Orbit with arrows, zoom with plus and minus',zh:'方向键旋转，加减键缩放'});ctx.invalidate()});
cv.onkeydown=e=>{
  const turn={ArrowUp:[0,-.1],ArrowDown:[0,.1],ArrowLeft:[-.1,0],ArrowRight:[.1,0],'+':[0,0,.9],'=':[0,0,.9],'-':[0,0,1.1]}[e.key];
  if(!turn)return;
  e.preventDefault();
  const target=ctx.controls.target;
  const s=new THREE.Spherical().setFromVector3(ctx.camera.position.clone().sub(target));
  s.theta+=turn[0];s.phi+=turn[1];s.radius*=turn[2]||1;s.makeSafe();
  ctx.camera.position.setFromSpherical(s).add(target);ctx.controls.update();ctx.invalidate();
};
App.three={setMode,focus,draw,reset(){
  labelsOn=true;Lab.$('#labelBtn').classList.add('on');setMode('rope');
}};
setMode(App.mode);
draw(App.ph);
