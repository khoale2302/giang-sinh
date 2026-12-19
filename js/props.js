/* Đồ vật Giáng sinh: dùng chung cho đồ treo trên cây, quà dưới gốc và đồ bày quanh rừng.
   Đồ treo có móc ở y = 0 và thõng xuống khoảng 2,4 đơn vị, mặt trước hướng +z. */
const Props = (() => {
  const G = {}, once = (k, f) => G[k] || (G[k] = f());
  const ball = () => once('ball', () => new THREE.SphereGeometry(1, 18, 12)), bead = () => once('bead', () => new THREE.SphereGeometry(1, 8, 6));
  const box = () => once('box', () => new THREE.BoxGeometry(1, 1, 1)), rod = () => once('rod', () => new THREE.CylinderGeometry(1, 1, 1, 12)), hoop = () => once('hoop', () => new THREE.TorusGeometry(1, .25, 6, 20)), cone = () => once('cone', () => new THREE.ConeGeometry(1, 1, 12));
  const RED = '#c4232f', SNOW = '#f6f4ef', GOLD = '#e8b04a', GREEN = '#2c8058', BLUE = '#3a78b4';
  const loop = c => ({ geo: hoop(), color: c, at: [0, -.1, 0], scale: [.13, .13, .13] });

  /* nơ hai cánh */
  const bow = (c, y, z, k = 1) => [...[-1, 1].map(d => ({ geo: ball(), color: c, at: [d * .24 * k, y + .05 * k, z], rot: [0, 0, d * .35], scale: [.26 * k, .15 * k, .12 * k] })), { geo: bead(), color: c, at: [0, y, z + .03 * k], scale: [.1 * k, .1 * k, .1 * k] }];

  /* Kẹo gậy: thân và móc cong, hai màu quấn xen kẽ */
  function cane(a = RED, b = SNOW) {
    const pts = []; for (let i = 0; i <= 10; i++) pts.push(new THREE.Vector3(.34, -2.4 + i * .18, 0)); for (let i = 1; i <= 10; i++) { const q = i / 10 * Math.PI * 1.08; pts.push(new THREE.Vector3(Math.cos(q) * .34, -.6 + Math.sin(q) * .42, 0)); }
    const c = new THREE.CatmullRomCurve3(pts), N = 15, out = [];
    for (let i = 0; i < N; i++) { const seg = new THREE.CatmullRomCurve3([0, .34, .67, 1].map(k => c.getPointAt((i + k) / N))); out.push({ geo: new THREE.TubeGeometry(seg, 3, .14, 8, false), color: i % 2 ? a : b }); }
    for (const q of [0, 1]) out.push({ geo: bead(), color: q ? b : b, at: c.getPointAt(q).toArray(), scale: [.14, .14, .14] });
    return out;
  }
  /* Tất đỏ cổ lông trắng */
  const sock = (c = RED, patch = SNOW) => [
    { geo: rod(), color: c, at: [0, -1.08, 0], scale: [.36, 1.2, .26] }, { geo: ball(), color: c, at: [.02, -1.72, 0], scale: [.4, .42, .28] }, { geo: ball(), color: c, at: [.36, -1.9, 0], scale: [.52, .29, .27] },
    { geo: ball(), color: patch, at: [.64, -1.9, 0], scale: [.27, .25, .265] }, { geo: ball(), color: patch, at: [-.17, -1.88, 0], scale: [.25, .26, .262] },
    { geo: rod(), color: SNOW, at: [0, -.45, 0], scale: [.45, .34, .34] }, { geo: hoop(), color: SNOW, at: [0, -.29, 0], rot: [Math.PI / 2, 0, 0], scale: [.38, .28, .3] }, { geo: hoop(), color: SNOW, at: [0, -.61, 0], rot: [Math.PI / 2, 0, 0], scale: [.38, .28, .3] },
    { geo: hoop(), color: patch, at: [0, -1.12, 0], rot: [Math.PI / 2, 0, 0], scale: [.32, .22, .22] }, loop(c)];
  const bell = () => { const prof = [[.02, -.35], [.3, -.42], [.46, -.75], [.54, -1.25], [.78, -1.62], [.8, -1.72], [.7, -1.74]].map(p => new THREE.Vector2(...p)); return [{ geo: once('bell', () => { const g = new THREE.LatheGeometry(prof.reverse(), 20); g.computeVertexNormals(); return g; }), color: GOLD }, { geo: bead(), color: '#8a5a1c', at: [0, -1.82, 0], scale: [.2, .2, .2] }, ...bow(RED, -.38, .3, 1.5), loop(GOLD)]; };
  const ginger = () => { const c = '#b8733a', f = .26, o = [{ geo: ball(), color: c, at: [0, -.72, 0], scale: [.5, .48, f] }, { geo: ball(), color: c, at: [0, -1.45, 0], scale: [.44, .55, f] }];
    for (const d of [-1, 1]) { o.push({ geo: ball(), color: c, at: [d * .5, -1.26, 0], rot: [0, 0, -d * .5], scale: [.4, .19, f * .9] }, { geo: ball(), color: c, at: [d * .27, -2.02, 0], rot: [0, 0, d * .25], scale: [.21, .42, f * .9] }, { geo: bead(), color: '#3a1c0c', at: [d * .17, -.66, f * .93], scale: [.065, .08, .05] }, { geo: bead(), color: SNOW, at: [d * .74, -1.2, f * .6], scale: [.07, .16, .08] }, { geo: bead(), color: SNOW, at: [d * .3, -2.28, f * .6], scale: [.16, .06, .08] }, { geo: bead(), color: SNOW, at: [d * .1, -.9, f * .93], scale: [.09, .04, .04] }); }
    o.push({ geo: bead(), color: RED, at: [0, -1.28, f], scale: [.085, .085, .05] }, { geo: bead(), color: RED, at: [0, -1.56, f], scale: [.085, .085, .05] }, loop(SNOW)); return o; };
  const flake = () => { const o = [loop('#ffffff')], c = '#e4f1ff', y = -1.2; for (let i = 0; i < 3; i++) o.push({ geo: box(), color: c, at: [0, y, 0], rot: [0, 0, i * Math.PI / 3], scale: [.13, 1.95, .12] }); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; for (const d of [-1, 1]) o.push({ geo: box(), color: c, at: [Math.sin(a) * .68 + Math.sin(a + d * 1.05) * .17, y + Math.cos(a) * .68 + Math.cos(a + d * 1.05) * .17, 0], rot: [0, 0, -(a + d * 1.05)], scale: [.1, .4, .1] }); } return o; };
  const heart = () => [{ geo: once('heart', () => { const s = new THREE.Shape(); s.moveTo(0, -2.05); s.bezierCurveTo(-1.5, -1.1, -.95, -.15, 0, -.72); s.bezierCurveTo(.95, -.15, 1.5, -1.1, 0, -2.05); const g = new THREE.ExtrudeGeometry(s, { depth: .16, bevelEnabled: true, bevelThickness: .16, bevelSize: .1, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -.08); return g; }), color: '#d8323f' }, loop(GOLD)];
  const drum = () => [{ geo: rod(), color: RED, at: [0, -1.1, 0], scale: [.62, .8, .62] }, ...[-.7, -1.5].map(y => ({ geo: rod(), color: GOLD, at: [0, y, 0], scale: [.68, .16, .68] })), { geo: rod(), color: SNOW, at: [0, -.62, 0], scale: [.58, .06, .58] }, ...Array.from({ length: 8 }, (_, i) => ({ geo: box(), color: GOLD, at: [Math.sin(i * TAU / 8) * .63, -1.1, Math.cos(i * TAU / 8) * .63], rot: [0, i * TAU / 8, i % 2 ? .45 : -.45], scale: [.06, .76, .05] })), loop(GOLD)];
  /* Quả châu có sọc */
  const striped = (a, b) => { const A = new THREE.Color(a), B = new THREE.Color(b); return [{ geo: once('ballHi', () => new THREE.SphereGeometry(1, 20, 24)), color: a, at: [0, -1.35, 0], tint: (p, n, ly) => Math.abs(ly) < .14 || Math.abs(Math.abs(ly) - .5) < .12 ? B : A }, { geo: rod(), color: GOLD, at: [0, -.3, 0], scale: [.22, .26, .22] }]; };
  /* Hộp quà, đáy ở y = 0 */
  const gift = (w, h, d, c, rib) => [{ geo: box(), color: c, at: [0, h * .42, 0], scale: [w, h * .84, d] }, { geo: box(), color: c, at: [0, h * .9, 0], scale: [w * 1.07, h * .2, d * 1.07] }, { geo: box(), color: rib, at: [0, h * .5, 0], scale: [w * .17, h * 1.02, d * 1.09] }, { geo: box(), color: rib, at: [0, h * .5, 0], scale: [w * 1.09, h * 1.02, d * .17] }, ...bow(rib, h * 1.09, 0, w * .85)];
  const hung = () => gift(1.2, 1.1, 1.2, GREEN, GOLD).map(p => ({ ...p, at: [p.at[0], p.at[1] - 1.75, p.at[2]] })).concat(loop(GOLD), { geo: rod(), color: GOLD, at: [0, -.38, 0], scale: [.03, .5, .03] });

  const mats = {}, mat = (rough = .55, metal = 0) => mats[rough + '/' + metal] || (mats[rough + '/' + metal] = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal, envMapIntensity: metal ? 1.5 : .7 }));
  const mesh = (key, parts, rough, metal) => new THREE.Mesh(once('m:' + key, () => bake(parts())), mat(rough, metal));
  const WRAPS = [[RED, GOLD], [GREEN, SNOW], [SNOW, RED], [BLUE, SNOW], [GOLD, RED], ['#8a4b9e', '#ffe0a6']];

  /* các loại đồ treo trên cây, ngoài quả châu trơn */
  const HANG = [
    () => mesh('cane', cane), () => mesh('sock', sock), () => mesh('bell', bell, .28, .75), () => mesh('ginger', ginger, .8), () => mesh('flake', flake, .25, .1), () => mesh('heart', heart, .25, .2), () => mesh('drum', drum, .45), () => mesh('hung', hung, .45),
    () => mesh('sockG', () => sock(GREEN, '#ffe0a6')), () => mesh('stripeR', () => striped('#b81f2d', '#fff4e2'), .2, .2), () => mesh('stripeB', () => striped('#1b5a86', '#ffd58a'), .2, .3), () => mesh('caneG', () => cane(GREEN, SNOW))
  ];
  return { mesh, mat, cane, sock, ginger, gift, bow, ball, bead, box, rod, hoop, cone, HANG, WRAPS, RED, SNOW, GOLD, GREEN, BLUE };
})();

/* Quà xếp dưới gốc cây. Đứng yên khi cây xoay, mỗi hộp nảy ra lúc đồ trang trí hiện lên. */
class GiftPile {
  constructor(scene, rnd) {
    this.g = new THREE.Group(); this.items = []; this.boxes = [];
    const spots = [[1.1, 1.1, .58, .46], [-1.05, 1.2, .54, .56], [-1.72, .75, .46, .36], [1.75, .5, .48, .6], [-.62, 1.62, .32, .26], [1.6, 1.25, .32, .28], [.72, 1.6, .3, .22], [-1.6, 1.4, .3, .3], [-1.75, -.4, .56, .7], [1.6, -.6, .5, .42], [.2, -1.6, .6, .4]], first = Math.floor(rnd() * Props.WRAPS.length);
    spots.forEach(([x, z, w, h], i) => { const c = (i + first) % Props.WRAPS.length, b = new GiftBox(w, h, w * .92, c), o = b.g; this.boxes.push(b); o.position.set(x, .01, z); o.rotation.y = (rnd() - .5) * 1.5; this.g.add(o); this.items.push(o); });
    scene.add(this.g); this.show(0);
  }
  show(q) { this.items.forEach((o, i) => { const e = clamp((q - i / this.items.length * .7) / .3); o.visible = e > 0; o.scale.setScalar(Math.max(.01, easeBack(e))); }); }
  remove() { this.boxes.forEach(b => b.remove()); this.g.removeFromParent(); }
}

/* Đồ bày quanh khu rừng */
class Dressing {
  constructor(scene, world) {
    this.scene = scene; const P = Props, put = (o, x, z, ry = 0, s = 1, y = 0) => { o.position.set(x, Ground.y(x, z) + y, z); o.rotation.y = ry; o.scale.setScalar(s); scene.add(o); return o; };
    const shade = (x, z, s) => { const m = world.shadow(s); m.position.set(x, Ground.y(x, z) + .03, z); scene.add(m); return m; };
    const gift = (x, z, w, h, c, ry) => { put(new GiftBox(w, h, w * .92, c).g, x, z, ry, 1, -.02); shade(x, z, w * 2); };

    /* xe trượt đầy quà, đỗ bên phải cây */
    const sl = new THREE.Group(); { const s = new THREE.Shape(); s.moveTo(-.95, .34); s.lineTo(.62, .34); s.quadraticCurveTo(1.02, .36, 1.08, .86); s.quadraticCurveTo(.86, .72, .6, .72); s.lineTo(-.3, .66); s.quadraticCurveTo(-.72, .72, -.86, 1.22); s.quadraticCurveTo(-1.2, 1.12, -.95, .34);
      const parts = [{ geo: new THREE.ExtrudeGeometry(s, { depth: .82, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 2, curveSegments: 10 }), color: P.RED, at: [0, 0, -.41] }];
      const run = new THREE.CatmullRomCurve3([[-1.15, .1], [-.5, .06], [.6, .06], [1.15, .12], [1.42, .4], [1.3, .64], [1.14, .56]].map(p => new THREE.Vector3(p[0], p[1], 0)));
      for (const z of [-.36, .36]) { parts.push({ geo: new THREE.TubeGeometry(run, 28, .038, 6), color: P.GOLD, at: [0, 0, z] }); for (const x of [-.65, .45]) parts.push({ geo: P.rod(), color: P.GOLD, at: [x, .2, z], scale: [.03, .3, .03] }); }
      for (const z of [-.47, .47]) parts.push({ geo: P.ball(), color: P.GOLD, at: [.1, .52, z], scale: [.5, .03, .02] });
      parts.push({ geo: P.ball(), color: '#8a5f3c', at: [-.42, .98, 0], scale: [.4, .46, .36] }, { geo: P.hoop(), color: P.GOLD, at: [-.42, 1.32, 0], rot: [Math.PI / 2, 0, 0], scale: [.17, .17, .2] }, { geo: P.cone(), color: '#8a5f3c', at: [-.42, 1.42, 0], rot: [Math.PI, 0, 0], scale: [.24, .24, .24] });
      const add = (g, at, r) => g.forEach(p => { const c = Math.cos(r), n = Math.sin(r), [x, y, z] = p.at; parts.push({ ...p, at: [at[0] + x, at[1] + y, at[2] + z] }); });
      for (const [w, h, d, c, x, z] of [[.42, .4, .4, 1, .12, .14], [.34, .52, .32, 2, .44, -.16], [.28, .26, .28, 3, .12, -.24]]) { const b = new GiftBox(w, h, d, c).g; b.position.set(x, .68, z); sl.add(b); } add(P.cane().map(p => ({ ...p, at: (p.at || [0, 0, 0]).map(v => v * .3), scale: (p.scale || [1, 1, 1]).map(v => v * .3) })), [-.08, 1.62, .1], 0);
      sl.add(new THREE.Mesh(bake(parts), P.mat(.4, .05))); } put(sl, 4.85, -2.6, -.42, 1.12); shade(4.85, -2.6, 3.2);

    /* người tuyết */
    const sm = new THREE.Group(), K = '#231a1c', parts = [[.5, .42], [.37, 1.06], [.27, 1.55]].map(([r, y]) => ({ geo: P.ball(), color: '#f1f6ff', at: [0, y, 0], scale: [r, r * .95, r] }));
    parts.push({ geo: P.cone(), color: '#ef8a2c', at: [0, 1.54, .4], rot: [Math.PI / 2, 0, 0], scale: [.05, .32, .05] }, { geo: P.hoop(), color: P.RED, at: [0, 1.32, 0], rot: [Math.PI / 2, 0, 0], scale: [.25, .25, .3] }, { geo: P.box(), color: P.RED, at: [.15, 1.1, .33], rot: [-.15, .2, .12], scale: [.13, .42, .05] }, { geo: P.rod(), color: K, at: [0, 1.76, 0], scale: [.33, .04, .33] }, { geo: P.rod(), color: K, at: [0, 1.94, 0], scale: [.21, .34, .21] }, { geo: P.rod(), color: P.RED, at: [0, 1.82, 0], scale: [.22, .08, .22] });
    for (const d of [-1, 1]) parts.push({ geo: P.bead(), color: K, at: [d * .095, 1.62, .235], scale: [.034, .04, .03] }, { geo: P.bead(), color: '#f3a79f', at: [d * .16, 1.51, .2], scale: [.045, .03, .025] }, { geo: P.rod(), color: '#5a3a28', at: [d * .56, 1.2, 0], rot: [0, 0, -d * 1.05], scale: [.02, .56, .02] }, { geo: P.rod(), color: '#5a3a28', at: [d * .76, 1.37, 0], rot: [0, 0, -d * .3], scale: [.014, .18, .014] });
    for (let i = 0; i < 5; i++) { const a = (i - 2) * .26; parts.push({ geo: P.bead(), color: K, at: [Math.sin(a) * .14, 1.46 + (1 - Math.cos(a)) * .22, .245], scale: [.016, .016, .016] }); } for (const y of [.98, 1.14]) parts.push({ geo: P.bead(), color: K, at: [0, y, .365], scale: [.035, .035, .03] });
    sm.add(new THREE.Mesh(bake(parts), P.mat(.8))); scene.add(sm); this.snowman = sm; this.snowShade = shade(0, 0, 1.9);

    /* dây treo tất giữa hai cọc, có bóng đèn nhỏ */
    const A = new THREE.Vector3(2.3, 0, -4.5), B = new THREE.Vector3(6.1, 0, -3.95); for (const p of [A, B]) { p.y = Ground.y(p.x, p.z); put(P.mesh('post', () => [{ geo: P.rod(), color: '#4a3226', at: [0, 1.5, 0], scale: [.05, 3, .05] }, { geo: P.bead(), color: P.SNOW, at: [0, 3.03, 0], scale: [.1, .07, .1] }], .9), p.x, p.z); p.y += 2.9; }
    const at = q => new THREE.Vector3().lerpVectors(A, B, q).setY(lerp(A.y, B.y, q) - Math.sin(q * Math.PI) * .3), line = [], bulbs = []; for (let i = 0; i <= 24; i++) line.push(at(i / 24)); scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 40, .014, 5), P.mat(.9)));
    scene.children[scene.children.length - 1].material = new THREE.MeshBasicMaterial({ color: '#3b2a22' });
    const pal = [[P.RED, P.SNOW], [P.GREEN, '#ffe0a6'], [P.SNOW, P.RED], [P.BLUE, P.SNOW], [P.RED, P.GOLD]];
    this.socks = pal.map(([c, p], i) => { const s = new THREE.Group(), o = P.mesh('sockline' + i, () => P.sock(c, p), .85); o.scale.setScalar(.42); o.rotation.y = -.12; s.add(o); s.position.copy(at((i + .7) / 5.4)); scene.add(s); return s; });
    for (let i = 0; i < 11; i++) { const p = at((i + .5) / 11); bulbs.push({ geo: P.bead(), color: ['#ffb84a', '#ff6a4a', '#8fd47a'][i % 3], at: [p.x, p.y - .07, p.z], scale: [.05, .065, .05] }); if (i % 2) { const s = glowSprite(world.warm, .6, .55); s.position.set(p.x, p.y - .07, p.z + .05); scene.add(s); } }
    scene.add(new THREE.Mesh(bake(bulbs), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })));

    /* kẹo gậy hai bên lối vào nhà, quà trước cửa */
    const cab = world.cabinGroup, c = Math.cos(cab.rotation.y), n = Math.sin(cab.rotation.y), from = (x, z) => [cab.position.x + x * c + z * n, cab.position.z - x * n + z * c];
    for (const z of [2.5, 3.55, 4.6]) for (const d of [-1, 1]) { const [x, w] = from(-.15 + d * .72, z), o = P.mesh('cane', P.cane); put(o, x, w, cab.rotation.y + (d > 0 ? 0 : Math.PI), .42, .98); }
    for (const [x, z, w, h, k, r] of [[.95, 1.95, .5, .46, 0, .3], [1.45, 1.9, .42, .62, 3, .8], [1.2, 2.4, .34, .3, 4, 0]]) { const [a, b] = from(x, z); gift(a, b, w, h, k, cab.rotation.y + r); }
    gift(4.55, -1.7, .4, .36, 4, .4); gift(6, -1.7, .5, .44, 1, -.3);

    /* đèn màu viền mái nhà và mũ Noel treo cạnh cửa */
    const eave = [], cols = ['#ffb84a', '#ff5a4a', '#7fd488', '#6cb8ff']; for (const d of [-1, 1]) for (let i = 0; i < 9; i++) { const q = (i + .3) / 9; eave.push({ geo: P.bead(), color: cols[(i + (d > 0 ? 2 : 0)) % 4], at: [d * lerp(0, 1.9, q), lerp(3.2, 1.75, q) - .05, 1.69], scale: [.055, .07, .055] }); }
    this.eave = new THREE.Mesh(bake(eave), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); cab.add(this.eave);
    for (const [x, k] of [[-.62, 0], [.34, 1]]) { const o = P.mesh('sockline' + k, () => P.sock(...pal[k]), .85); o.scale.setScalar(.27); o.position.set(x, 1.62, 1.42); cab.add(o); }
    this.place(false);
  }
  place(st, roomy = innerHeight > 520) { const [x, z, s, r] = st ? [2.4, 3.9, .72, -.5] : !roomy ? [-3.5, -3.1, 1, .35] : [-6.6, 1.1, 1, .5]; this.snowman.position.set(x, Ground.y(x, z) - .03, z); this.snowman.scale.setScalar(s); this.snowman.rotation.y = r; this.snowShade.position.set(x, Ground.y(x, z) + .03, z); }
  update(t) { this.socks.forEach((s, i) => { s.rotation.z = Air.wind * .75 + Math.sin(t * (1.3 + Air.gust * 6) + i * 1.3) * (.05 + Air.gust * .12); s.rotation.x = Math.sin(t * 1.1 + i) * .04; }); this.snowman.rotation.z = Math.sin(t * .9) * .012 - Air.wind * .03; }
}
