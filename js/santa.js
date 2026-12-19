/* Đoàn xe của ông già Noel: bóng xanh đêm viền sáng bay ngang trời, rắc lại một dải sao tuyết.
   Mỗi chuyến tự chọn chiều bay và đường lượn mới. Mọi hình quay mặt về +x. */
class SantaRide {
  constructor(scene, light) {
    this.scene = scene; this.light = light; this.t = -1; this.next = 5; this.onstart = () => {};
    this.g = new THREE.Group(); this.g.visible = false; scene.add(this.g);
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uFlash: { value: 0 } },
      vertexShader: 'attribute vec3 color; varying vec3 vC, vN; void main(){ vC = color; vN = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec3 vC, vN; void main(){ vec3 n = normalize(vN); float rim = pow(1. - abs(n.z), 2.2) * smoothstep(-.35, .7, n.y);
        gl_FragColor = vec4(vC * (.75 + .35 * n.y) + vec3(.34, .52, .86) * rim * .75, 1.);
        #include <colorspace_fragment>
      }`
    });
    const ball = new THREE.SphereGeometry(1, 14, 10), rod = new THREE.CylinderGeometry(1, 1, 1, 7), cone = new THREE.ConeGeometry(1, 1, 10), NAVY = '#101c40', DEEP = '#0b1532';
    const oval = (x, y, z, a, b, c, r = 0, color = NAVY) => ({ geo: ball, color, at: [x, y, z], rot: [0, 0, r], scale: [a, b, c] });
    const limb = (a, b, r, z = 0, color = NAVY) => ({ geo: rod, color, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z], rot: [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2], scale: [r, Math.hypot(b[0] - a[0], b[1] - a[1]), r] });
    const mesh = parts => new THREE.Mesh(bake(parts), this.mat);

    /* tuần lộc: thân một khối, hai cặp chân xoay riêng để phi nước đại */
    const body = [oval(-.02, 1, 0, .56, .24, .2), oval(.36, 1.07, 0, .27, .29, .2, .4), oval(-.4, 1.03, 0, .25, .26, .2), limb([.42, 1.1], [.76, 1.62], .13), oval(.5, 1.28, 0, .17, .24, .13, -.5), oval(.92, 1.68, 0, .23, .115, .1, -.25), oval(.78, 1.7, 0, .13, .12, .11), oval(-.64, 1.17, 0, .13, .07, .06, -.6), oval(.64, 1.78, .1, .12, .045, .04, 2.6)];
    for (const z of [.09, -.09]) body.push(limb([.74, 1.78], [.6, 2.08], .03, z), limb([.6, 2.08], [.66, 2.46], .026, z), limb([.61, 2.1], [.36, 2.3], .022, z), limb([.36, 2.3], [.34, 2.52], .018, z), limb([.63, 2.22], [.86, 2.4], .02, z), limb([.49, 2.2], [.5, 2.42], .017, z));
    const leg = (pts, z) => [limb(pts[0], pts[1], .065, z), limb(pts[1], pts[2], .04, z), oval(pts[2][0], pts[2][1], z, .06, .045, .045, 0, DEEP)];
    const front = [...leg([[0, 0], [.36, -.2], [.28, -.58]], .09), ...leg([[0, 0], [.44, -.06], [.66, -.4]], -.09)], back = [...leg([[0, 0], [-.24, -.36], [-.62, -.52]], .09), ...leg([[0, 0], [-.1, -.42], [-.44, -.72]], -.09)];
    const G = [body, front, back].map(p => bake(p));
    this.team = Array.from({ length: 4 }, (_, i) => {
      const d = new THREE.Group(), b = new THREE.Mesh(G[0], this.mat), f = new THREE.Mesh(G[1], this.mat), k = new THREE.Mesh(G[2], this.mat); f.position.set(.38, .95, 0); k.position.set(-.42, .95, 0); d.add(b, f, k);
      if (i === 3) { const n = glowSprite(glowTexture('255,80,64'), 1.1, 1); n.position.set(1.14, 1.63, .1); d.add(n); }       // chú dẫn đầu mũi đỏ
      this.g.add(d); return { d, f, k };
    });

    /* xe trượt, ông già Noel, bao quà */
    const s = new THREE.Shape(); s.moveTo(-.95, .34); s.lineTo(.62, .34); s.quadraticCurveTo(1.02, .36, 1.12, .95); s.quadraticCurveTo(.88, .74, .6, .74); s.lineTo(-.3, .7); s.quadraticCurveTo(-.78, .78, -1.02, 1.4); s.quadraticCurveTo(-1.34, 1.1, -.95, .34);
    const run = new THREE.CatmullRomCurve3([[-1.25, .12], [-.5, .04], [.6, .04], [1.2, .12], [1.5, .42], [1.36, .68], [1.18, .58]].map(p => new THREE.Vector3(p[0], p[1], 0))), parts = [{ geo: new THREE.ExtrudeGeometry(s, { depth: .6, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 2, curveSegments: 10 }), color: NAVY, at: [0, 0, -.3] }];
    for (const z of [-.28, .28]) { parts.push({ geo: new THREE.TubeGeometry(run, 28, .045, 6), color: DEEP, at: [0, 0, z] }); for (const x of [-.65, .45]) parts.push(limb([x, .05], [x, .36], .035, z, DEEP)); }
    parts.push(oval(-.62, 1.18, 0, .46, .5, .34, .2), oval(-.5, 1.68, 0, .16, .12, .14), oval(.14, 1.1, 0, .34, .42, .3), oval(.2, 1.66, 0, .2, .21, .2), oval(.32, 1.5, 0, .17, .22, .16, .3), { geo: ball, color: '#3c4f80', at: [.2, 1.8, 0], scale: [.235, .06, .22] }, { geo: cone, color: NAVY, at: [.08, 1.99, 0], rot: [0, 0, .5], scale: [.19, .42, .18] }, { geo: ball, color: '#3c4f80', at: [-.06, 2.17, 0], scale: [.075, .075, .075] });
    const arm = mesh([limb([0, 0], [.42, .16], .085), oval(.48, .18, 0, .09, .08, .08)]); arm.position.set(.2, 1.3, .22); this.arm = arm;
    this.sled = new THREE.Group(); this.sled.add(mesh(parts), arm); const lamp = glowSprite(glowTexture('255,190,100'), 1.5, .75); lamp.position.set(1.15, 1.02, 0); this.sled.add(lamp); this.g.add(this.sled);

    /* dây cương nối từ xe tới từng chú tuần lộc */
    this.rope = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(33 * 3), 3)), new THREE.LineBasicMaterial({ color: '#5f7fc0', fog: false, toneMapped: false })); this.rope.frustumCulled = false; scene.add(this.rope); this.rope.visible = false;

    /* dải sao tuyết: hạt chỉ ghi lúc sinh ra, phần trôi và mờ do shader tính */
    const n = this.n = light ? 900 : 1900; this.i = 0; this.p = new Float32Array(n * 3).fill(-999); this.v = new Float32Array(n * 3); this.b = new Float32Array(n * 4).fill(-99);
    const g = this.dust = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('aV', new THREE.BufferAttribute(this.v, 3)); g.setAttribute('aB', new THREE.BufferAttribute(this.b, 4));
    this.u = { uT: { value: 0 }, uPx: { value: 1 } };
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec3 aV; attribute vec4 aB; uniform float uT, uPx; varying float vA, vS; varying vec3 vC;
        void main(){ float a = uT - aB.x, q = a / aB.y; vec3 p = position + aV * (1. - exp(-a * .9)); p.y -= a * .10 + sin(a * .9 + aB.w * 30.) * .06; p.x += sin(a * .7 + aB.w * 20.) * .10;
          vec4 mv = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; if (q < 0. || q > 1.) gl_Position = vec4(2., 2., 2., 1.);
          vS = step(.80, aB.w); vA = smoothstep(0., .03, q) * pow(1. - clamp(q, 0., 1.), 1.1) * (.62 + .38 * sin(uT * (3. + aB.w * 7.) + aB.w * 60.)); vC = mix(vec3(.74,.87,1.), vec3(1.,.96,.78), step(.6, fract(aB.w * 7.)));
          gl_PointSize = uPx * aB.z * (1. + vS * 1.7) / -mv.z; }`,
      fragmentShader: `varying float vA, vS; varying vec3 vC; void main(){ vec2 p = abs(gl_PointCoord - .5) * 2.; float d = length(p), dot1 = smoothstep(.75, .1, d), star = clamp(.055 / (p.x * p.y * 9. + .05) * (1. - d), 0., 1.) * smoothstep(1., .25, d);
        gl_FragColor = vec4(vC * mix(dot1, star, vS) * vA, 1.); }` })); m.frustumCulled = false; m.renderOrder = 3; scene.add(m);
  }

  /* points: 4 điểm trên trời, đã đổi sang toạ độ thế giới */
  start(points, scale, sec) { this.curve = new THREE.CatmullRomCurve3(points, false, 'centripetal'); this.len = this.curve.getLength(); this.curve.arcLengthDivisions = 300; this.sec = sec; this.t = 0; this.k = scale; this.drip = 0; this.prev = null; this.g.visible = this.rope.visible = true; this.onstart(sec); }
  stop() { this.t = -1; this.g.visible = this.rope.visible = false; }
  seat(o, dist, y = 0) {                                    // đặt một món lên đường bay, nghiêng theo độ dốc
    const u = clamp(dist / this.len, 0, 1), p = this.curve.getPointAt(u), q = this.curve.getTangentAt(u), L = q.x < 0; o.position.set(p.x, p.y + y, p.z); o.scale.set(L ? -this.k : this.k, this.k, this.k); o.rotation.z = L ? -Math.atan2(q.y, -q.x) : Math.atan2(q.y, q.x); return p;
  }
  update(dt, t) {
    this.u.uT.value = t; if (this.t < 0) return false; this.t += dt; const q = this.t / this.sec; if (q >= 1) { this.stop(); return false; }
    const k = this.k, train = 12.4 * k, head = train + (this.len - train) * q, s = head - train + 1.6 * k, bob = i => Math.sin(t * 5.2 + i * 1.5) * .10 * k;
    this.seat(this.sled, s, Math.sin(t * 2.1) * .07 * k); this.arm.rotation.z = .5 + Math.sin(t * 5) * .35;
    this.team.forEach((a, i) => { this.seat(a.d, s + (3.5 + i * 2.35) * k, bob(i)); const f = t * 8.5 + i * 1.3; a.f.rotation.z = Math.sin(f) * .5; a.k.rotation.z = Math.sin(f + 2.2) * .45; });
    /* dây */
    this.g.updateMatrixWorld(true); const R = this.rope.geometry.attributes.position, knots = [new THREE.Vector3(1.1, .8, .1).applyMatrix4(this.sled.matrixWorld), ...this.team.map(a => new THREE.Vector3(.3, 1.2, .15).applyMatrix4(a.d.matrixWorld))]; let j = 0;
    for (let i = 0; i < 4; i++) for (let h = 0; h < 8; h++) { const a = h / 8, p = knots[i].clone().lerp(knots[i + 1], a); R.setXYZ(j++, p.x, p.y - Math.sin(a * Math.PI) * .12 * k, p.z); } R.setXYZ(j, knots[4].x, knots[4].y, knots[4].z); R.needsUpdate = true;
    /* rắc sao từ đuôi xe */
    const tail = new THREE.Vector3(-1.1, .55, 0).applyMatrix4(this.sled.matrixWorld), from = this.prev || tail, gs = () => (Math.random() + Math.random() + Math.random() - 1.5) * .9;
    for (this.drip += dt * (this.light ? 150 : 310); this.drip > 1; this.drip--) {
      const i = this.i = (this.i + 1) % this.n, b = Math.random(); this.p.set([lerp(from.x, tail.x, b) + gs() * .25, lerp(from.y, tail.y, b) + gs() * .45 * k, tail.z + gs() * .4], i * 3); this.v.set([gs() * .7 * k, gs() * 1.35 * k - .25, gs() * .5], i * 3); this.b.set([t, 3.6 + Math.random() * 2.6, .10 + Math.pow(Math.random(), 2.5) * .30, Math.random()], i * 4);
    }
    this.prev = tail; for (const a of ['position', 'aV', 'aB']) this.dust.attributes[a].needsUpdate = true; return true;
  }
}
