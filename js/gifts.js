/* Hộp quà bấm vào là mở: hộp rung, nắp bật ra, món quà bay lên khoe rồi về ngồi trong hộp.
   Bấm lại thì hộp đóng nắp và đổi món khác. Mỗi món cao khoảng 1 đơn vị, đáy ở y = 0, mặt hướng +z. */
const Toys = (() => {
  const P = Props, INK = '#1d1216', PI = Math.PI, pair = f => [-1, 1].flatMap(f);
  const b = (color, at, scale, rot) => ({ geo: P.ball(), color, at, scale: Array.isArray(scale) ? scale : [scale, scale, scale], rot }), d = (color, at, s) => ({ geo: P.bead(), color, at, scale: Array.isArray(s) ? s : [s, s, s] }), rod = (color, at, scale, rot) => ({ geo: P.rod(), color, at, scale, rot }), ring = (color, at, scale) => ({ geo: P.hoop(), color, at, rot: [PI / 2, 0, 0], scale });
  const fit = (parts, [x, y, z], s) => parts.map(p => { const a = p.at || [0, 0, 0], k = p.scale || [1, 1, 1]; return { ...p, at: [x + a[0] * s, y + a[1] * s, z + a[2] * s], scale: k.map(v => v * s) }; });
  const eyes = (x, y, z, s) => pair(k => [d(INK, [k * x, y, z], [s, s * 1.2, s * .7]), d('#ffffff', [k * x + s * .35, y + s * .45, z + s * .55], s * .34)]);
  const cap = (x, y, z, s) => [{ geo: P.cone(), color: P.RED, at: [x, y + s * .8, z], rot: [-.2, 0, -.2], scale: [s, s * 1.7, s] }, ring(P.SNOW, [x, y, z], [s * .86, s * .86, s]), d(P.SNOW, [x + s * .34, y + s * 1.66, z - s * .34], s * .34)];

  const bear = () => { const F = '#b87a43', C = '#f0d9b2'; return [b(F, [0, .3, 0], [.25, .28, .22]), b(C, [0, .29, .08], [.17, .2, .16]), b(F, [0, .7, 0], [.25, .225, .21]), b(C, [0, .645, .16], [.1, .08, .08]), d(INK, [0, .685, .235], [.036, .026, .02]), ...eyes(.092, .75, .187, .025), ...pair(k => [b(F, [k * .19, .88, 0], .085), b(C, [k * .19, .878, .045], [.05, .05, .05]), b(F, [k * .25, .38, .08], [.075, .16, .08], [-.5, 0, k * .6]), b(F, [k * .17, .1, .17], [.1, .1, .17]), b(C, [k * .17, .1, .325], [.062, .062, .02]), d('#f09a8c', [k * .15, .67, .165], [.035, .024, .02])]), ...P.bow('#d8323f', .49, .2, .42)]; };
  const clip = () => { const K = '#ff8fb0', o = [rod(P.GOLD, [0, .3, -.06], [.035, 1.02, .022], [0, 0, PI / 2]), rod('#c98b2e', [.04, .24, -.1], [.03, .94, .02], [0, 0, PI / 2 + .07]), d(P.GOLD, [-.5, .28, -.08], .06)];
    pair(k => [b(K, [k * .28, .56, 0], [.29, .2, .12], [0, 0, k * .42]), b('#e8628c', [k * .2, .545, .07], [.15, .085, .07], [0, 0, k * .42]), { geo: P.box(), color: K, at: [k * .13, .26, .03], rot: [0, 0, k * .34], scale: [.13, .34, .04] }]).forEach(p => o.push(p)); for (const [x, y] of [[.36, .66], [.46, .6], [.4, .5], [.28, .7]]) for (const k of [-1, 1]) o.push(d('#fff4f7', [k * x, y, .105], [.025, .025, .018]));
    o.push(b('#fff6ee', [0, .52, .1], .1), d('#ffffff', [-.03, .56, .18], .025)); return o; };
  const socks = () => [...fit(P.sock('#ff9fb4', '#fff4f7').slice(0, -1), [-.2, .98, -.1], .42), ...fit(P.sock('#ff9fb4', '#fff4f7').slice(0, -1), [.06, 1.02, .13], .42), d('#d8325a', [.04, .66, .255], [.045, .04, .02]), d('#d8325a', [.1, .66, .255], [.045, .04, .02]), d('#d8325a', [.07, .625, .255], [.045, .045, .02])];
  const cocoa = () => [rod('#d8454f', [0, .3, 0], [.29, .56, .29]), rod(P.SNOW, [0, .3, 0], [.294, .16, .294]), ring('#e9616a', [0, .58, 0], [.275, .275, .12]), { geo: P.hoop(), color: '#d8454f', at: [.34, .31, 0], scale: [.15, .17, .15] }, rod('#5b2f1d', [0, .585, 0], [.262, .02, .262]), ...[[-.1, .08, .3], [.06, .12, 1], [.02, -.07, .6], [-.13, -.09, 1.4]].map(([x, z, r]) => rod('#fff7ee', [x, .63, z], [.075, .085, .075], [.25, r, .2])), ...fit(P.cane(), [.1, 1.12, -.06], .24), ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU; return d(i % 2 ? '#d8454f' : '#2c8058', [Math.sin(a) * .292, .3, Math.cos(a) * .292], [.04, .04, .02]); })];
  const globe = () => { const o = [rod('#8a4b2c', [0, .08, 0], [.31, .16, .31]), ring(P.GOLD, [0, .17, 0], [.28, .28, .12]), b('#f4f8ff', [0, .24, 0], [.29, .08, .29]), ...[[.17, .3, .21], [.135, .42, .18], [.095, .53, .15]].map(([r, y, h]) => ({ geo: P.cone(), color: '#2f8f5f', at: [-.05, y, 0], scale: [r, h, r] })), d('#ffd066', [-.05, .63, 0], .035), b('#f4f8ff', [.16, .31, .08], .065), b('#f4f8ff', [.16, .4, .08], .045), d('#ef8a2c', [.16, .4, .13], [.012, .012, .03])], r = seeded(5); for (let i = 0; i < 26; i++) { const a = r() * TAU, q = Math.sqrt(r()) * .28; o.push(d('#ffffff', [Math.sin(a) * q, .34 + r() * .4, Math.cos(a) * q], .012)); } return o; };
  const mittens = () => pair(k => [b('#4b9bd0', [k * .29, .54, 0], [.17, .25, .1], [0, 0, -k * .12]), b('#4b9bd0', [k * .12, .47, .03], [.058, .12, .06], [0, 0, k * .5]), rod(P.SNOW, [k * .26, .25, 0], [.15, .15, .1], [0, 0, -k * .12]), ring(P.SNOW, [k * .26, .2, 0], [.13, .085, .12]), ...[0, 1, 2].map(i => ({ geo: P.box(), color: '#ffffff', at: [k * .29, .56, .096], rot: [0, 0, i * PI / 3], scale: [.022, .17, .016] }))]);
  const duck = () => [b('#ffd24a', [0, .28, 0], [.29, .25, .34]), b('#ffd24a', [0, .36, -.32], [.1, .1, .12], [.8, 0, 0]), b('#ffd24a', [0, .65, .1], [.205, .2, .2]), b('#f58a2c', [0, .61, .3], [.1, .035, .1]), b('#e87420', [0, .585, .28], [.08, .025, .08]), ...eyes(.085, .7, .272, .027), ...pair(k => [b('#ffc02e', [k * .275, .31, -.02], [.06, .14, .2], [.25, 0, 0]), d('#ff9c7a', [k * .145, .62, .235], [.032, .022, .02])]), ...cap(0, .82, .07, .15)];
  const kitty = () => { const F = '#9aa6bd', C = '#f7f4f0'; return [b(F, [0, .28, 0], [.23, .27, .21]), b(C, [0, .27, .08], [.15, .19, .145]), b(F, [0, .68, 0], [.26, .215, .21]), b(C, [0, .62, .14], [.1, .07, .08]), d('#f08a9b', [0, .655, .222], [.026, .018, .016]), ...eyes(.1, .71, .187, .03), ...pair(k => [{ geo: P.cone(), color: F, at: [k * .165, .88, 0], rot: [0, 0, -k * .28], scale: [.095, .2, .06] }, { geo: P.cone(), color: '#f5b5bd', at: [k * .162, .87, .03], rot: [0, 0, -k * .28], scale: [.055, .13, .045] }, b(C, [k * .1, .08, .2], [.075, .065, .11]), ...[-.02, .025].map(y => rod('#ffffff', [k * .24, .625 + y, .15], [.005, .2, .005], [0, 0, PI / 2 + k * y * 6]))]), b(F, [.26, .12, -.06], [.2, .06, .06], [0, -.5, .5]), ring('#d8323f', [0, .475, 0], [.155, .155, .12]), b(P.GOLD, [0, .45, .2], .045)]; };
  const cake = () => { const o = [{ geo: new THREE.CylinderGeometry(.29, .2, .34, 20), color: '#f3b04c', at: [0, .17, 0] }, ...Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU; return { geo: P.box(), color: i % 2 ? '#e8923a' : '#ffd08a', at: [Math.sin(a) * .25, .17, Math.cos(a) * .25], rot: [.26 * Math.cos(a), a, 0], scale: [.045, .34, .03] }; }), ...[[.215, .38, .4], [.17, .5, .42], [.115, .61, .42], [.055, .7, .4]].map(([r, y, t]) => ring('#ffb3c7', [0, y, 0], [r, r, t * .95])), b('#ffb3c7', [0, .46, 0], [.22, .18, .22]), b('#d8222f', [0, .82, 0], .085), rod('#3f7a3c', [.03, .93, 0], [.01, .13, .01], [0, 0, -.3])], r = seeded(8), c = ['#ffffff', '#6cc6e8', '#ffe066', '#8fdc8a', '#ff5f7e']; for (let i = 0; i < 26; i++) { const a = r() * TAU, q = r(), y = .4 + q * .28; o.push(d(c[i % 5], [Math.sin(a) * lerp(.275, .13, q), y, Math.cos(a) * lerp(.275, .13, q)], [.018, .018, .018])); } return o; };
  const beanie = () => [{ geo: new THREE.SphereGeometry(1, 24, 14, 0, TAU, 0, PI / 2), color: '#c4232f', at: [0, .2, 0], scale: [.36, .5, .36], tint: (() => { const A = new THREE.Color('#c4232f'), B = new THREE.Color('#fff4e6'), G = new THREE.Color('#2c8058'); return (p, n, y) => y > .34 && y < .5 ? B : y > .56 && y < .7 ? G : A; })() }, ring(P.SNOW, [0, .17, 0], [.33, .33, .46]), ...Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU; return b('#ffffff', [Math.sin(a) * .375, .17, Math.cos(a) * .375], [.04, .11, .04]); }), b(P.SNOW, [0, .8, 0], .13), ...Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, y = 1 - i / 13 * 2, q = Math.sqrt(1 - y * y); return d('#ffffff', [Math.sin(a) * q * .115, .8 + y * .115, Math.cos(a) * q * .115], .05); })];
  const ginger = () => fit(P.ginger().slice(0, -1), [0, 1.04, 0], .42);
  const candy = () => { const o = [rod('#fffaf2', [0, .24, 0], [.026, .5, .026]), rod('#ff7fa0', [0, .68, 0], [.31, .1, .31], [PI / 2, 0, 0]), { geo: P.hoop(), color: '#ff7fa0', at: [0, .68, 0], scale: [.29, .29, .2] }, ...P.bow('#4b9bd0', .33, .05, .4)], cs = ['#ffffff', '#ffd95c', '#79d2c0']; for (const z of [.058, -.058]) for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i <= 22; i++) { const q = i / 22, a = k / 3 * TAU + q * 4.4, r = .02 + q * .27; pts.push(new THREE.Vector3(Math.cos(a) * r, .68 + Math.sin(a) * r, z)); } o.push({ geo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, .026, 6), color: cs[k] }); } return o; };

  /* chất liệu tự sáng nhẹ theo màu của chính nó để món quà không chìm trong bóng đêm */
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, envMapIntensity: .6, fog: false }); mat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor.rgb * .30;'); };
  const glass = new THREE.MeshStandardMaterial({ color: '#d8ecff', transparent: true, opacity: .2, roughness: .04, metalness: .1, envMapIntensity: 2.4, depthWrite: false, fog: false });
  const list = [['Một chú gấu bông để ôm', bear], ['Chiếc kẹp nơ xinh cài tóc', clip], ['Đôi tất len ấm bàn chân', socks], ['Cốc ca cao nóng hổi', cocoa], ['Quả cầu tuyết tí hon', globe], ['Đôi găng tay len', mittens], ['Bạn vịt đội mũ Noel', duck], ['Bé mèo bông mềm xèo', kitty], ['Bánh cupcake dâu', cake], ['Chiếc mũ len có quả bông', beanie], ['Cậu bánh gừng giòn rụm', ginger], ['Cây kẹo mút xoắn vị', candy]];
  const geos = []; let bag = [], last = -1;
  return { count: list.length, make(i) { const m = new THREE.Mesh(geos[i] || (geos[i] = bake(list[i][1]())), mat); if (list[i][1] === globe) { const g = new THREE.Mesh(P.ball(), glass); g.position.y = .5; g.scale.setScalar(.37); g.renderOrder = 6; m.add(g); } m.name = list[i][0]; return m; },
    draw() { if (!bag.length) { bag = list.map((_, i) => i); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag[bag.length - 1] === last) bag.reverse(); } return this.make(last = bag.pop()); } };
})();

class GiftBox {
  constructor(w, h, d, wrap) {
    const P = Props, [c, rib] = P.WRAPS[wrap], key = `${w}/${h}/${d}/${wrap}`, dark = '#' + new THREE.Color(c).multiplyScalar(.28).getHexString(), box = (color, at, scale) => ({ geo: P.box(), color, at, scale }), t = w * .05, H = h * .84;
    Object.assign(this, { w, h, d, state: '', t: 0, toy: null, g: new THREE.Group(), body: new THREE.Group() });
    this.closed = P.mesh('gift' + key, () => P.gift(w, h, d, c, rib), .45);
    const base = P.mesh('giftBase' + key, () => [box(dark, [0, h * .16, 0], [w * .96, h * .3, d * .96]), ...[-1, 1].flatMap(k => [box(c, [k * (w - t) / 2, H / 2, 0], [t, H, d]), box(c, [0, H / 2, k * (d - t) / 2], [w, H, t]), box(dark, [k * (w / 2 - t * 1.15), H / 2, 0], [t * .4, H * .99, d * .9]), box(dark, [0, H / 2, k * (d / 2 - t * 1.15)], [w * .9, H * .99, t * .4]), box(rib, [0, H / 2, k * d * .5], [w * .17, H * 1.005, d * .09]), box(rib, [k * w * .5, H / 2, 0], [w * .09, H * 1.005, d * .17])])], .45);
    const lid = P.mesh('giftLid' + key, () => [box(c, [0, h * .9, 0], [w * 1.07, h * .2, d * 1.07]), box(rib, [0, h * .905, 0], [w * .17, h * .21, d * 1.09]), box(rib, [0, h * .905, 0], [w * 1.09, h * .21, d * .17]), ...P.bow(rib, h * 1.09, 0, w * .85)], .45);
    this.hinge = new THREE.Group(); this.hinge.position.set(0, H, -d * .535); lid.position.set(0, -H, d * .535); this.hinge.add(lid); this.opened = new THREE.Group(); this.opened.add(base, this.hinge); this.opened.visible = false;
    this.body.add(this.closed, this.opened); this.g.add(this.body); this.box = new THREE.Box3(new THREE.Vector3(-w * .58, 0, -d * .58), new THREE.Vector3(w * .58, h * 1.22, d * .58)); GiftBox.all.add(this);
  }
  lid(q) { this.hinge.rotation.x = -1.95 * q; this.hinge.position.y = this.h * (.84 + .12 * q); }
  swap(open) { this.opened.visible = open; this.closed.visible = !open; }
  drop() { if (this.toy) this.toy.removeFromParent(); this.toy = null; }
  reset() { this.drop(); this.state = ''; this.swap(false); this.body.rotation.z = 0; this.body.position.y = 0; this.body.scale.setScalar(1); }
  remove() { this.reset(); GiftBox.all.delete(this); this.g.removeFromParent(); }
}
GiftBox.all = new Set();

/* Điều khiển việc mở quà: mỗi lúc chỉ một món được khoe trước màn hình */
class Surprises {
  constructor(scene, world, embers, hearts, note) { Object.assign(this, { scene, embers, hearts, note, hero: null, ray: new THREE.Raycaster(), inv: new THREE.Matrix4(), v: new THREE.Vector3(), seat: new THREE.Vector3(), to: new THREE.Vector3(), q: new THREE.Ray() }); this.glow = glowSprite(world.warm, 1, 0); this.glow.renderOrder = 5; scene.add(this.glow); this.onshake = this.onopen = () => {}; }
  hit(ray) {
    let best = null; if (this.hero && this.hero.state === 'hold' && ray.distanceToPoint(this.v.copy(this.hero.toy.position).setY(this.hero.toy.position.y + this.size * .5)) < this.size * .5) return { box: this.hero, z: 0 };
    for (const b of GiftBox.all) { if (!b.g.visible || b.g.scale.x < .9) continue; const p = this.q.copy(ray).applyMatrix4(this.inv.copy(b.g.matrixWorld).invert()).intersectBox(b.box, this.v); if (!p) continue; const z = p.applyMatrix4(b.g.matrixWorld).distanceTo(ray.origin); if (!best || z < best.z) best = { box: b, z }; }
    return best;
  }
  tap(b) {
    if (b.state === 'hold') return this.home(b); if (b.state && b.state !== 'seat') return; if (this.hero && this.hero !== b) this.home(this.hero);
    b.t = 0; b.state = b.state === 'seat' ? 'close' : 'shake'; if (b.state === 'shake') this.onshake();
  }
  home(b) { if (b.state === 'fly' || b.state === 'hold') { b.state = 'home'; b.t = 0; b.from = b.toy.position.clone(); b.fromS = b.toy.scale.x; b.yaw = b.toy.rotation.y; } if (this.hero === b) { this.hero = null; this.note.classList.remove('show'); } }
  hush() { if (this.hero) { const b = this.hero; this.home(b); b.t = 9; } }                 // cất ngay món đang khoe (đổi màn, chụp thiệp)
  /* Cho món đang bay về ngồi đúng hộp trong lúc chụp ảnh; trả về hàm đưa mọi thứ lại như cũ */
  tuck(cam) {
    const back = [], glow = this.glow.visible; this.glow.visible = false;
    for (const b of GiftBox.all) { if (!b.toy || b.state === 'seat' || b.state === 'close') continue; const o = b.toy, p = o.position.clone(), r = o.rotation.clone(), s = o.scale.x; back.push(() => { o.position.copy(p); o.rotation.copy(r); o.scale.setScalar(s); }); b.body.localToWorld(o.position.set(0, b.h * .42, 0)); o.scale.setScalar(b.w * 1.12); o.rotation.set(0, Math.atan2(cam.position.x - o.position.x, cam.position.z - o.position.z), 0); }
    return () => { this.glow.visible = glow; back.forEach(f => f()); };
  }
  /* Chỗ khoe quà: ngay trên hộp nhưng sát máy quay, không đè phần chữ */
  aim(b, cam, W, H, top) {
    const px = Math.min(Math.max(H * .21, 104), W * .42), p = b.g.getWorldPosition(this.v).project(cam), sx = clamp((p.x + 1) / 2, (px * .5 + 14) / W, 1 - (px * .5 + 14) / W), sy = clamp((1 - p.y) / 2 - .16, top + px * .5 / H, Math.min(.74, 1 - (px * .56 + 50) / H));
    this.ray.setFromCamera({ x: sx * 2 - 1, y: 1 - sy * 2 }, cam); const D = 7.2; this.size = px / H * 2 * D * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); this.to.copy(this.ray.ray.origin).addScaledVector(this.ray.ray.direction, D).y -= this.size * .5;
    this.note.style.transform = `translate(${clamp(sx * W, 118, W - 118).toFixed(1)}px, ${(sy * H + px * .56).toFixed(1)}px) translateX(-50%)`;
  }
  update(dt, t, cam, W, H, top) {
    let shine = 0;
    for (const b of GiftBox.all) {
      if (!b.state) continue; b.t += dt; const S = b.w * 1.12, face = b.toy ? Math.atan2(cam.position.x - b.toy.position.x, cam.position.z - b.toy.position.z) : 0; b.body.localToWorld(this.seat.set(0, b.h * .42, 0));
      if (b === this.hero) this.aim(b, cam, W, H, top);
      if (b.state === 'shake') {
        const q = b.t / .46; b.body.rotation.z = Math.sin(b.t * 42) * .10 * Math.sin(Math.min(1, q) * Math.PI); b.body.position.y = Math.abs(Math.sin(b.t * 21)) * .05; const k = 1 - .12 * smooth(.6, 1, q); b.body.scale.set(2 - k, k, 2 - k);
        if (q >= 1) {
          if (this.hero) this.home(this.hero);               // bấm liền nhiều hộp: món trước nhường chỗ
          b.reset(); b.swap(true); b.lid(0); b.toy = Toys.draw(); this.scene.add(b.toy); b.toy.position.copy(this.seat); b.state = 'fly'; b.t = 0; this.hero = b; this.aim(b, cam, W, H, top); this.note.textContent = b.toy.name; this.note.classList.add('show');
          for (let i = 0; i < 46; i++) { const a = Math.random() * TAU, v = .5 + Math.random() * 1.7; this.embers.emit(this.seat.x, this.seat.y + b.h * .5, this.seat.z, Math.sin(a) * v, 1.6 + Math.random() * 3.4, Math.cos(a) * v, .6 + Math.random() * .9, .05 + Math.random() * .08); } this.hearts.puff(this.seat.clone().setY(this.seat.y + b.h), 5); this.onopen();
        }
      } else if (b.state === 'fly') {
        const q = clamp(b.t / .95), e = 1 - Math.pow(1 - q, 3), o = b.toy; b.lid(easeBack(clamp(b.t / .5))); o.position.lerpVectors(this.seat, this.to, e); o.position.y += Math.sin(q * Math.PI) * .55; o.scale.setScalar(lerp(S * .3, this.size, easeBack(q))); o.rotation.y = face + (1 - e) * TAU * 1.5; shine = q; if (q >= 1) { b.state = 'hold'; b.t = 0; }
      } else if (b.state === 'hold') {
        const o = b.toy; o.position.copy(this.to).y += Math.sin(b.t * 2.2) * this.size * .035; o.scale.setScalar(this.size); o.rotation.set(0, face + Math.sin(b.t * 1.5) * .55, Math.sin(b.t * 2.2) * .05); shine = 1;
        if (Math.random() < dt * 14) { const a = Math.random() * TAU, r = this.size * .55; this.embers.emit(o.position.x + Math.sin(a) * r, o.position.y + this.size * (.5 + Math.cos(a) * .55), o.position.z - .1, 0, .5, 0, .9, .035 + Math.random() * .03); } if (b.t > 4.2) this.home(b);
      } else if (b.state === 'home') {
        const q = clamp(b.t / .7), e = easeInOut(q), o = b.toy; b.lid(1); o.position.lerpVectors(b.from, this.seat, e); o.position.y += Math.sin(q * Math.PI) * .25; o.scale.setScalar(lerp(b.fromS, S, e)); o.rotation.set(0, lerp(b.yaw, face, e), 0); if (q >= 1) { b.state = 'seat'; b.t = 0; }
      } else if (b.state === 'seat') { const o = b.toy; o.position.copy(this.seat).y += Math.max(0, Math.sin(Math.min(b.t, .3) / .3 * Math.PI)) * .04; o.scale.setScalar(S * b.g.scale.x); o.rotation.set(0, face + Math.sin(t * 1.1 + b.w * 9) * .12, 0); }
      else if (b.state === 'close') { const q = clamp(b.t / .36), o = b.toy; o.position.copy(this.seat).y -= q * b.h * .3; o.scale.setScalar(Math.max(.01, S * (1 - q))); b.lid(1 - q * q); if (q >= 1) { b.reset(); b.state = 'shake'; b.t = 0; this.onshake(); } }
    }
    this.glow.material.opacity = damp(this.glow.material.opacity, shine * .42, 6, dt); this.glow.visible = this.glow.material.opacity > .01; if (this.hero && this.hero.toy) { const o = this.hero.toy; this.glow.position.copy(o.position).y += o.scale.y * .5; this.glow.position.addScaledVector(this.v.copy(this.glow.position).sub(cam.position).normalize(), this.size * .8); this.glow.scale.setScalar(this.size * 3); }
  }
}
