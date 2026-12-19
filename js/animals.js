/* Các con vật 3D dáng tròn trịa. Mỗi con quay mặt về +z, chân chạm y = 0. */
const Zoo = (() => {
  const sphere = new THREE.SphereGeometry(1, 18, 12), bead = new THREE.SphereGeometry(1, 8, 6), cone = new THREE.ConeGeometry(1, 1, 12), tube = new THREE.CapsuleGeometry(1, 1, 4, 10), ring = new THREE.TorusGeometry(1, .3, 8, 22), cyl = new THREE.CylinderGeometry(1, 1, 1, 8);
  const cache = {}, mat = (c, rough = .85) => cache[c + rough] || (cache[c + rough] = new THREE.MeshStandardMaterial({ color: c, roughness: rough, envMapIntensity: .6 }));
  const white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), INK = '#1a1013';
  const put = (g, geo, m, p, s, r) => { if (geo === sphere && Math.max(...[].concat(s)) < .07) geo = bead; const o = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); o.position.set(...p); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); if (r) o.rotation.set(...r); g.add(o); return o; };
  const node = (g, p) => { const n = new THREE.Group(); n.position.set(...p); g.add(n); return n; };

  function face(head, R, y, gap, z = 1) {                   // mắt đen láng có đốm sáng, má hồng
    const eyes = [];
    for (const d of [-1, 1]) {
      const zz = Math.sqrt(Math.max(.01, R * R - gap * gap - y * y)) * z, e = node(head, [d * gap, y, zz * .96]);
      put(e, sphere, mat(INK, .15), [0, 0, 0], [R * .115, R * .14, R * .08]); put(e, sphere, white, [R * .035, R * .05, R * .07], R * .036); eyes.push(e);
      put(head, sphere, '#f08a80', [d * gap * 1.55, y - R * .27, Math.sqrt(Math.max(.01, R * R - (gap * 1.55) ** 2 - (y - R * .27) ** 2)) * z * .94], [R * .13, R * .085, R * .06]);
    }
    return eyes;
  }
  function scarf(g, p, r, c) { put(g, ring, c, p, [r, r, r * 1.1], [Math.PI / 2, 0, 0]); const n = node(g, [p[0] + r * .5, p[1] - r * .1, p[2] + r * .95]); put(n, tube, c, [0, -r * .5, 0], [r * .24, r * .34, r * .12]); return n; }
  function hat(g, p, r, c) { const n = node(g, p); put(n, cone, c, [0, r * .75, 0], [r, r * 1.6, r], [-.15, 0, .1]); put(n, ring, '#f7f4ee', [0, 0, 0], [r * .92, r * .92, r * .8], [Math.PI / 2, 0, 0]); put(n, sphere, '#f7f4ee', [-r * .16, r * 1.58, -r * .22], r * .3); n.rotation.z = -.16; return n; }

  function quad(o) {
    const g = new THREE.Group(), legs = [], by = o.leg + o.bh * .82, R = o.head;
    put(g, sphere, o.fur, [0, by, 0], [o.bw, o.bh, o.bl]);
    if (o.belly) put(g, sphere, o.belly, [0, by - o.bh * .2, o.bl * .42], [o.bw * .78, o.bh * .8, o.bl * .62]);
    for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const n = node(g, [x * o.bw * .58, o.leg + o.bh * .35, z * o.bl * .58]); const l = (o.leg + o.bh * .35) * .5; put(n, tube, o.fur, [0, -l, 0], [o.lw, l * .62, o.lw]); put(n, sphere, o.paw || o.fur, [0, -l * 2 + o.lw * .7, o.lw * .25], [o.lw * 1.15, o.lw * .8, o.lw * 1.35]); legs.push(n); }
    const head = node(g, [0, by + o.bh * o.hy, o.bl * o.hz]); put(head, sphere, o.fur, [0, 0, 0], [R * 1.08, R, R]);
    return { g, legs, head, by };
  }

  const make = {
    fox() {
      const a = quad({ fur: '#e2742b', belly: '#fff1e2', bw: .2, bh: .2, bl: .31, leg: .15, lw: .058, paw: '#3a2320', head: .255, hy: 1.25, hz: .72 }), h = a.head;
      for (const d of [-1, 1]) { const e = node(h, [d * .155, .17, 0]); put(e, cone, '#e2742b', [0, .09, 0], [.095, .23, .055], [0, 0, -d * .22]); put(e, cone, '#3a2320', [d * .016, .165, 0], [.045, .095, .035], [0, 0, -d * .22]); (a.ears = a.ears || []).push(e); put(h, sphere, '#fff1e2', [d * .125, -.085, .135], [.12, .1, .11]); }
      put(h, sphere, '#fff1e2', [0, -.07, .215], [.085, .065, .11]); put(h, sphere, mat(INK, .2), [0, -.04, .325], .03); a.eyes = face(h, .255, .03, .11);
      a.tail = node(a.g, [0, a.by + .03, -.28]); put(a.tail, sphere, '#e2742b', [0, .1, -.2], [.105, .115, .25], [.5, 0, 0]); put(a.tail, sphere, '#fff1e2', [0, .205, -.37], [.078, .085, .1], [.5, 0, 0]);
      a.flap = scarf(a.g, [0, a.by + .13, .19], .135, '#2f8a64'); return { ...a, r: .42, h: .62, gait: 'trot', voice: 3 };
    },
    bunny(fur = '#f6f2ee') {
      const a = quad({ fur, belly: '#ffffff', bw: .17, bh: .18, bl: .22, leg: .07, lw: .055, head: .2, hy: 1.15, hz: .62 }), h = a.head; a.ears = [];
      for (const d of [-1, 1]) { const e = node(h, [d * .075, .16, -.02]); put(e, tube, fur, [0, .15, 0], [.048, .115, .032]); put(e, tube, '#f2a6a0', [0, .15, .02], [.024, .09, .018]); e.rotation.z = -d * .14; a.ears.push(e); }
      put(h, sphere, '#f07f7f', [0, -.03, .198], [.026, .019, .016]); for (const d of [-1, 1]) put(h, sphere, '#ffffff', [d * .038, -.065, .168], [.05, .038, .035]); a.eyes = face(h, .2, .02, .095);
      put(a.g, sphere, '#ffffff', [0, a.by + .03, -.23], .075); return { ...a, r: .3, h: .5, gait: 'hop', voice: 2 };
    },
    bear() {
      const a = quad({ fur: '#8a5636', belly: '#c99468', bw: .27, bh: .27, bl: .34, leg: .13, lw: .085, head: .29, hy: 1.12, hz: .66 }), h = a.head; a.ears = [];
      for (const d of [-1, 1]) { const e = node(h, [d * .2, .205, 0]); put(e, sphere, '#8a5636', [0, 0, 0], [.09, .09, .05]); put(e, sphere, '#d9a67c', [0, 0, .03], [.052, .052, .03]); a.ears.push(e); }
      put(h, sphere, '#e0b48c', [0, -.08, .23], [.125, .095, .09]); put(h, sphere, mat(INK, .2), [0, -.035, .315], [.042, .03, .026]); a.eyes = face(h, .29, .045, .12);
      a.flap = scarf(a.g, [0, a.by + .17, .2], .18, '#c9303c'); put(a.g, sphere, '#8a5636', [0, a.by + .06, -.34], .07); return { ...a, r: .5, h: .75, gait: 'waddle', voice: 1 };
    },
    penguin() {
      const g = new THREE.Group(), legs = [], dark = '#26324a'; put(g, sphere, dark, [0, .33, 0], [.235, .3, .21]); put(g, sphere, '#f7f4ee', [0, .3, .06], [.185, .25, .172]);
      const head = node(g, [0, .64, .015]); put(head, sphere, dark, [0, 0, 0], .205); for (const d of [-1, 1]) put(head, sphere, '#f7f4ee', [d * .068, -.02, .085], [.105, .12, .13]); put(head, cone, '#f2a33a', [0, -.035, .235], [.042, .09, .035], [Math.PI / 2, 0, 0]);
      const eyes = face(head, .205, .03, .08, 1.03), ears = [];
      for (const d of [-1, 1]) { const n = node(g, [d * .075, .05, .07]); put(n, sphere, '#f2a33a', [0, -.02, .03], [.07, .03, .1]); legs.push(n); const w = node(g, [d * .2, .46, 0]); put(w, sphere, dark, [d * .035, -.13, 0], [.04, .165, .09], [0, 0, d * .28]); ears.push(w); }
      const flap = scarf(g, [0, .49, .02], .165, '#e0a12e'); hat(head, [0, .13, -.01], .145, '#c9303c'); return { g, legs, head, eyes, flap, wings: ears, by: .33, r: .34, h: .85, gait: 'waddle', voice: 4 };
    },
    deer(red, s = 1) {
      const fur = '#a5714a', a = quad({ fur, belly: '#ead0b1', bw: .24, bh: .25, bl: .42, leg: .48, lw: .052, paw: '#3a2320', head: .2, hy: 2.15, hz: 1.08 }), h = a.head; a.ears = [];
      put(a.g, tube, fur, [0, a.by + .3, .36], [.11, .24, .11], [.42, 0, 0]); put(h, sphere, '#ead0b1', [0, -.07, .17], [.11, .09, .14]); put(h, sphere, mat(red ? '#f0323c' : INK, .2), [0, -.03, .3], red ? .055 : .036);
      if (red) { const s1 = glowSprite(glowTexture('255,70,60'), .75, .75); s1.position.set(0, -.03, .36); h.add(s1); }
      for (const d of [-1, 1]) {
        const e = node(h, [d * .17, .08, -.03]); put(e, sphere, fur, [d * .075, .02, 0], [.11, .05, .035], [0, 0, d * .35]); a.ears.push(e);
        if (s > .8) { const t = node(h, [d * .075, .17, -.02]); t.rotation.z = -d * .42; put(t, cyl, '#d8b184', [0, .17, 0], [.02, .36, .02]); put(t, cyl, '#d8b184', [d * .075, .2, .02], [.015, .19, .015], [0, 0, -d * .95]); put(t, cyl, '#d8b184', [d * .06, .33, 0], [.014, .16, .014], [.2, 0, -d * .7]); put(t, cyl, '#d8b184', [-d * .04, .33, .02], [.013, .13, .013], [0, 0, d * .6]); }
      }
      a.eyes = face(h, .2, .035, .1); for (let i = 0; i < 7; i++) put(a.g, sphere, '#f3dfc6', [(i % 2 ? 1 : -1) * .205, a.by + .1 + (i % 3) * .05, -.28 + i * .08], [.028, .028, .035]);
      a.flap = scarf(a.g, [0, a.by + .33, .37], .14, red ? '#2f8a64' : '#3d6fb0'); a.tail = node(a.g, [0, a.by + .12, -.4]); put(a.tail, sphere, '#f7f4ee', [0, 0, 0], [.06, .085, .05]); a.g.scale.setScalar(s);
      return { ...a, r: .7 * s, h: 1.5 * s, gait: 'walk', voice: 0 };
    },
    bird(c = '#d23b35', wing = '#8e2322') {
      const g = new THREE.Group(); put(g, sphere, c, [0, 0, 0], [.1, .095, .13]); put(g, sphere, '#f7e3d2', [0, -.03, .045], [.075, .065, .09]); const head = node(g, [0, .085, .1]); put(head, sphere, c, [0, 0, 0], .078); put(head, cone, c, [0, .085, -.02], [.03, .08, .03], [-.4, 0, 0]); put(head, cone, '#f2a33a', [0, -.005, .09], [.022, .06, .022], [Math.PI / 2, 0, 0]);
      const eyes = face(head, .078, .012, .042), wings = []; for (const d of [-1, 1]) { const w = node(g, [d * .08, .03, 0]); put(w, sphere, wing, [d * .11, 0, -.02], [.13, .018, .075]); wings.push(w); } put(g, sphere, wing, [0, .015, -.17], [.045, .016, .1]);
      return { g, legs: [], head, eyes, wings, by: 0, r: .25, h: .3, gait: 'fly', voice: 5 };
    }
  };
  /* Gộp các khối cứng trong từng khớp thành một lưới để giảm lượt vẽ */
  const bodyMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, envMapIntensity: .5 });
  function fuse(g) {
    const own = g.children.filter(c => c.isMesh); [...g.children].filter(c => c.isGroup).forEach(fuse); if (!own.length) return;
    const geo = bake(own.map(o => ({ geo: o.geometry, color: o.material.color, at: o.position.toArray(), rot: [o.rotation.x, o.rotation.y, o.rotation.z], scale: o.scale.toArray() })));
    own.forEach(o => g.remove(o)); g.add(new THREE.Mesh(geo, bodyMat));
  }
  return { make, put, node, fuse, sphere, cyl, mat };
})();

/* Một con vật biết đi: lượn quanh cây hoặc lang thang phía xa, dừng lại ngó nghiêng, co mình khi gió tới */
class Walker {
  constructor(scene, world, body, path) {
    Object.assign(this, body, { path, t0: Math.random() * 20, phase: 0, rest: 0, until: 2 + Math.random() * 6, jumpY: 0, jumpV: 0, joy: 0, blink: 2, heading: 0, move: 0, step: 0 });
    this.hold = new THREE.Group(); this.hold.add(this.g); scene.add(this.hold);
    if (this.gait !== 'fly') { this.sh = world.shadow(this.r * 3.1); scene.add(this.sh); }
    this.pos = new THREE.Vector3(); if (path.scale) this.hold.scale.setScalar(path.scale);
    this.place(); this.heading = this.aim();
  }
  place() {
    const p = this.path;
    if (p.type === 'orbit') this.pos.set(Math.sin(p.a) * p.r * p.sx, 0, Math.cos(p.a) * p.r * .92);
    else if (p.type === 'fly') this.pos.set(Math.sin(p.a) * p.r * p.sx, p.y + Math.sin(p.a * 2.3) * .8, Math.cos(p.a) * p.r);
    else if (p.type === 'sit') this.pos.set(p.x, 0, p.z);
    else this.pos.set(p.x, 0, p.z);
    if (p.type !== 'fly') this.pos.y = Ground.y(this.pos.x, this.pos.z);
  }
  aim() { const p = this.path; if (p.type === 'orbit' || p.type === 'fly') { const d = p.dir; return Math.atan2(Math.cos(p.a) * p.sx * d, -Math.sin(p.a) * d); } if (p.type === 'sit') return p.face; return Math.atan2(p.tx - p.x, p.tz - p.z); }
  jump(v = 2.6) { if (this.jumpY < .02) this.jumpV = v; }

  update(dt, t, ctx) {
    const p = this.path, time = t + this.t0; this.until -= dt; this.joy = Math.max(0, this.joy - dt);
    const brace = p.type === 'fly' ? 0 : Air.gust;
    if (this.until < 0 && p.type !== 'fly') { this.rest = this.rest ? 0 : 1; this.until = this.rest ? 2 + Math.random() * 3.2 : 5 + Math.random() * 8; this.gaze = Math.random() > .4 ? 'cam' : 'tree'; if (this.rest && Math.random() > .55) this.joy = 1.4; }
    let want = this.rest || this.joy > 0 || p.type === 'sit' ? 0 : 1 - brace * .75;
    if (p.type === 'orbit') for (const o of ctx.walkers) if (o !== this && o.path.type === 'orbit' && o.path.dir === p.dir && o.path.lane === p.lane) { const gap = (((o.path.a - p.a) * p.dir) % TAU + TAU) % TAU; if (gap < .62) want *= smooth(.36, .62, gap); }
    this.move = damp(this.move, want, 5, dt); const v = p.speed * this.move;
    if (p.type === 'orbit' || p.type === 'fly') p.a += v * dt * p.dir / p.r;
    else if (p.type === 'roam') { const dx = p.tx - p.x, dz = p.tz - p.z, d = Math.hypot(dx, dz); if (d < .25) { p.tx = (Math.random() * 2 - 1) * ctx.wide; p.tz = lerp(p.z0, p.z1, Math.random()); if (Math.abs(p.tx - p.x) < ctx.wide * .5) p.tx = -Math.sign(p.x || 1) * ctx.wide * (.5 + Math.random() * .5); } else { p.x += dx / d * v * dt; p.z += dz / d * v * dt; } }
    this.place();
    let to = this.aim(); if ((this.rest || this.joy > 0) && p.type !== 'fly') to = this.gaze === 'tree' && this.joy <= 0 ? Math.atan2(-this.pos.x, -this.pos.z) : Math.atan2(ctx.cam.x - this.pos.x, ctx.cam.z - this.pos.z);
    this.heading += Math.atan2(Math.sin(to - this.heading), Math.cos(to - this.heading)) * Math.min(1, dt * 4.5);

    this.jumpV -= 10 * dt; this.jumpY += this.jumpV * dt; if (this.jumpY <= 0) { this.jumpY = 0; this.jumpV = 0; if (this.joy > .25) this.jumpV = 2.1; }
    this.phase += dt * (this.gait === 'hop' ? 7.2 : this.gait === 'fly' ? 22 : p.speed * 11 / Math.max(.5, this.h)) * (this.gait === 'fly' ? 1 : this.move);
    const f = this.phase, m = this.move; let bob = 0, roll = 0, pitch = 0;
    if (this.gait === 'hop') { bob = Math.abs(Math.sin(f * .5)) * .2 * m; pitch = -Math.cos(f) * .12 * m; this.legs.forEach((l, i) => { l.rotation.x = Math.sin(f + (i < 2 ? 0 : 2)) * .6 * m; }); }
    else if (this.gait === 'waddle') { roll = Math.sin(f) * .1 * m; bob = Math.abs(Math.sin(f)) * .03 * m; this.legs.forEach((l, i) => { l.rotation.x = Math.sin(f + (i === 1 || i === 2 ? Math.PI : 0)) * .5 * m; if (this.legs.length === 2) l.position.y = .05 + Math.max(0, Math.sin(f + i * Math.PI)) * .05 * m; }); }
    else if (this.gait !== 'fly') { bob = Math.abs(Math.sin(f)) * .025 * m; this.legs.forEach((l, i) => { l.rotation.x = Math.sin(f + (i === 1 || i === 2 ? Math.PI : 0)) * .62 * m; }); }
    const breathe = 1 + Math.sin(time * 2.2) * .012; this.g.position.y = bob; this.g.rotation.set(pitch, 0, roll); if (this.gait !== 'fly') this.g.scale.y = this.g.scale.x * breathe * (1 - brace * .06);
    this.head.rotation.set((this.rest && this.gaze === 'tree' ? -.35 : 0) + Math.sin(time * 1.1) * .05 + brace * .28, Math.sin(time * .7) * .22 * (1 - m * .6), Math.sin(time * .53) * .1);
    const side = Math.sin(this.heading) * 0 + Math.cos(this.heading) * Air.wind;              // gió so với hướng đang đứng
    if (this.ears) this.ears.forEach((e, i) => { e.rotation.x = -brace * .5 + Math.sin(time * 3 + i) * .05; });
    if (this.wings) this.wings.forEach((w, i) => { const d = i ? 1 : -1; w.rotation.z = this.gait === 'fly' ? d * Math.sin(f) * .9 : d * (this.joy > 0 ? 1.1 + Math.sin(time * 16) * .4 : .06 + Math.abs(Math.sin(f)) * .18 * m); });
    if (this.tail) this.tail.rotation.y = Math.sin(time * (this.joy > 0 ? 16 : 3.5)) * (.22 + (this.joy > 0 ? .3 : 0));
    if (this.flap) this.flap.rotation.set(-.15 - m * .4 - brace * .9, 0, side * 1.2 + Math.sin(time * (2 + brace * 12)) * (.06 + brace * .25));
    this.blink -= dt; if (this.blink < -.12) this.blink = 1.8 + Math.random() * 3.5; const shut = this.blink < 0 || brace > .55 || this.joy > 0; this.eyes.forEach(e => { e.scale.y = damp(e.scale.y, shut ? .16 : 1, 30, dt); });

    this.hold.position.copy(this.pos); this.hold.position.y += this.jumpY; this.hold.rotation.set(0, 0, 0); this.hold.rotation.order = 'ZYX'; this.hold.rotation.y = this.heading; this.hold.rotation.z = p.type === 'fly' ? p.dir * -.25 : -Air.wind * .07;
    if (this.sh) { this.sh.position.set(this.pos.x, this.pos.y + .025, this.pos.z); this.sh.material.opacity = 1 - clamp((this.jumpY + bob) * 1.1, 0, .7); }
    if (p.print && m > .3 && this.jumpY < .02) { this.step += v * dt; if (this.step > p.print) { this.step = 0; this.foot = -(this.foot || 1); ctx.prints.add(this.pos, this.heading, this.foot * this.r * .28, this.r * .17); } }
  }
  center(v) { return v.set(this.pos.x, this.pos.y + this.jumpY + this.h * .5 * this.hold.scale.x, this.pos.z); }
}

/* Dấu chân để lại trên tuyết, dấu cũ mờ dần rồi được dùng lại */
class Footprints {
  constructor(scene, n = 220) {
    this.n = n; this.i = 0; const g = new THREE.CircleGeometry(1, 10); g.rotateX(-Math.PI / 2);
    this.m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: '#5d86bd', transparent: true, opacity: .5, depthWrite: false }), n); this.m.frustumCulled = false; this.m.renderOrder = 1;
    this.q = []; const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) this.m.setMatrixAt(i, z); scene.add(this.m);
  }
  add(p, a, side, s) {
    const x = p.x + Math.cos(a) * side, z = p.z - Math.sin(a) * side, q = { x, z, a, s, t: 0 }; this.q[this.i] = q; this.i = (this.i + 1) % this.n;
  }
  update(dt) {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), sc = new THREE.Vector3();
    this.q.forEach((f, i) => { if (!f) return; f.t += dt * (1 + Air.gust * 5); const k = f.s * Math.sqrt(clamp(1 - f.t / 34)); this.m.setMatrixAt(i, m.compose(v.set(f.x, Ground.y(f.x, f.z) + .016, f.z), q.setFromAxisAngle(up, f.a), sc.set(k, 1, k * 1.45))); });
    this.m.instanceMatrix.needsUpdate = true;
  }
}
