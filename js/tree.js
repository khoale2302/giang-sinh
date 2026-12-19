/* Cây thông 3D. Mỗi chiếc lá là một chữ cái trong tên: chữ bật lên khỏi mặt tuyết,
   chạy xoắn quanh thân rồi đậu vào cành. Cành, đèn, quả châu đều uốn theo gió và theo tay chạm. */
const TREE_H = 6.4, LIFT = .76;                            // LIFT: phần gốc lộ ra dưới tán
const spread = h => 2.32 * Math.pow(Math.max(0, 1 - h), .84) + .09;

/* Cùng một phép uốn dùng cho lá, cành, dây đèn; bản JS bên dưới dùng cho quả châu */
const BEND = `
  uniform vec4 uTouch[4]; uniform vec3 uPush[4]; uniform vec2 uSway, uWind; uniform float uTime, uGust;
  vec3 bend(vec3 p){
    float h = clamp(p.y / ${TREE_H.toFixed(1)}, 0., 1.), r = length(p.xz);
    p.y += sin(uTime * 1.35 + p.x * 1.7 + p.z * 1.4) * .014 * r;
    p.xz += uWind * uGust * (.04 + .085 * r) * (.75 + .25 * sin(uTime * 6. + p.y * 3. + p.x * 2.));
    p.y += sin(uTime * 11. + p.x * 5. + p.z * 4.3 + p.y * 2.) * uGust * .028 * r;
    for (int i = 0; i < 4; i++) { vec3 d = p - uTouch[i].xyz; p += uPush[i] * uTouch[i].w * exp(-dot(d, d) * 1.35) * min(1., r * .8 + .15); }
    p.xz += uSway * h * h * 1.25; p.y -= dot(uSway, uSway) * h * .35;
    return p;
  }`;
/* Ánh trăng lạnh từ trên, lửa trại ấm từ bên, đèn trên cây hắt từ trong ra */
const SHADE = `
  uniform vec3 uFire; uniform float uFirePow, uLit, uFlash;
  vec3 shade(vec3 wp, vec3 n, float ao){
    vec3 L = vec3(.12,.19,.32) * (.6 + .4 * n.y) * ao;
    L += vec3(.40,.60,1.) * max(dot(n, normalize(vec3(.5,.78,.36))), 0.) * .58 * ao;
    vec3 f = uFire - wp; float d2 = dot(f, f); f /= sqrt(d2);
    L += vec3(1.,.48,.16) * (max(dot(n, f), 0.) * .8 + .2) * uFirePow * 6.5 / (1.5 + d2);
    L += vec3(1.,.60,.26) * uLit * (.10 + .32 * ao);
    return L + vec3(uFlash * .5);
  }`;

class NameTree {
  constructor(name, opt) {
    this.name = name.normalize('NFC'); this.opt = opt;
    this.chars = Array.from(this.name); this.glyphs = this.chars.filter(c => c.trim());
    this.rnd = seeded(hashName(this.name));
    this.root = new THREE.Group(); this.root.position.y = LIFT; this.disposables = [];
    this.U = {
      uTouch: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, -9, 0, 0)) }, uPush: { value: Array.from({ length: 4 }, () => new THREE.Vector3()) },
      uSway: { value: new THREE.Vector2() }, uWind: { value: new THREE.Vector2(1, 0) }, uGust: { value: 0 }, uTime: { value: 0 },
      uFire: { value: new THREE.Vector3() }, uFirePow: { value: 1 }, uLit: { value: 0 }, uFlash: { value: 0 },
      uT: { value: 0 }, uFly: { value: opt.calm ? .5 : 2.7 }, uBulb: { value: 0 }, uSnow: { value: 1 }, uPx: { value: 1 },
      uFogC: { value: FOG }, uFogD: { value: FOG_DENSITY }
    };
    this.span = opt.calm ? .6 : 8.6;                        // chữ cuối cùng rời mặt tuyết sau chừng này giây
    this.touches = Array.from({ length: 4 }, () => ({ a: 0, v: 0, hold: 0, goal: 0 }));
    this.sway = { x: 0, z: 0, vx: 0, vz: 0 }; this.spin = 0;
    this.buildBranches(); this.buildTrunk(); this.buildBoughs(); this.buildLetters(); this.buildLights(); this.buildOrnaments(); this.buildStar();
    this.proxy = new THREE.Mesh(new THREE.ConeGeometry(2.45, 6.1, 18, 1), new THREE.MeshBasicMaterial({ visible: false })); this.proxy.position.y = 3.55; this.root.add(this.proxy);
  }
  keep(...x) { this.disposables.push(...x); return x[0]; }
  dispose() { for (const d of this.disposables) d.dispose(); this.root.removeFromParent(); this.pile.remove(); }

  /* ---------- khung cành ---------- */
  buildBranches() {
    const K = 25, r = this.rnd; this.branches = [];
    for (let k = 0; k < K; k++) {
      const q = k / (K - 1), y = .82 + Math.pow(q, .94) * 5.2, h = (y - .55) / (TREE_H - .55), n = Math.round(lerp(11, 4, q)), off = k * 2.4;
      for (let i = 0; i < n; i++) {
        const a = off + (i + (r() - .5) * .55) / n * TAU, L = spread(h) * (.84 + r() * .26);
        this.branches.push({ k, q, y: y + (r() - .5) * .12, a, L, droop: lerp(.30, .02, h) + r() * .08, lift: .2 + r() * .06 });
      }
    }
  }
  along(b, s, side = 0) {                                   // điểm trên cành, s từ 0 (thân) đến 1 (ngọn)
    const R = b.L * s; return [Math.sin(b.a) * R + Math.cos(b.a) * side, b.y + (-b.droop * s + b.lift * s * s) * b.L, Math.cos(b.a) * R - Math.sin(b.a) * side];
  }

  buildTrunk() {
    const g = this.keep(new THREE.CylinderGeometry(.03, .27, TREE_H - .2 + LIFT, 12, 12)); g.translate(0, (TREE_H - .2 - LIFT) / 2, 0);
    { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .9 * Math.pow(smooth(.1, -LIFT, p.getY(i)), 2) * (.75 + .25 * Math.sin(Math.atan2(p.getX(i), p.getZ(i)) * 5)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } }   // gốc xoè thành rễ
    const m = this.keep(new THREE.ShaderMaterial({
      uniforms: this.U,
      vertexShader: `${BEND}${SHADE} varying vec3 vC; varying vec2 vU; varying float vF; uniform float uT;
        void main(){ float g = clamp((uT - ${(this.U.uFly.value * .8).toFixed(2)}) / ${(this.span * .95).toFixed(2)}, 0., 1.); vec3 p = position; p.y = min(p.y, ${(-LIFT).toFixed(2)} + ${(LIFT + .3).toFixed(2)} * smoothstep(0., .03, g) + g * ${TREE_H.toFixed(1)}); p = bend(p); vec4 w = modelMatrix * vec4(p, 1.);
          vC = shade(w.xyz, normalize(mat3(modelMatrix) * normal), .6); vU = uv; vec4 mv = viewMatrix * w; vF = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec3 vC; varying vec2 vU; varying float vF; uniform vec3 uFogC; uniform float uFogD; ${NOISE}
        void main(){ float n = fbm(vec2(vU.x * 26., vU.y * 22.)); vec3 c = mix(vec3(.10,.045,.025), vec3(.32,.17,.10), n) * vC * 1.5; c = mix(uFogC, c, exp(-pow(vF * uFogD, 2.))); gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    }));
    this.root.add(new THREE.Mesh(g, m));
  }

  /* ---------- cành lá kim phủ tuyết, làm nền tối cho chữ nổi lên ---------- */
  buildBoughs() {
    const pos = [], nor = [], uv = [], ax = [], idx = [], S = 5, r = this.rnd;
    for (const b of this.branches) for (const roll of [-.95, .95, .1]) {
      const base = pos.length / 3, wid = b.L * .34 + .13, cr = Math.cos(roll), sr = Math.sin(roll), ph = this.when(b.y, b.a);
      for (let i = 0; i <= S; i++) {
        const s = i / S * 1.07; const c = this.along(b, s);
        for (const e of [-1, 1]) {
          pos.push(c[0] + Math.cos(b.a) * e * wid * cr, c[1] + e * wid * sr * .8, c[2] - Math.sin(b.a) * e * wid * cr);
          const nx = -sr * Math.cos(b.a) + Math.sin(b.a) * .35, nz = sr * Math.sin(b.a) + Math.cos(b.a) * .35, ny = Math.abs(cr) + .35, l = Math.hypot(nx, ny, nz); nor.push(nx / l, ny / l, nz / l);
          uv.push(i / S, e * .5 + .5); ax.push(b.y, ph, s, r());
        }
        if (i < S) { const k = base + i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      }
    }
    const g = this.keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aB', new THREE.Float32BufferAttribute(ax, 4)); g.setIndex(idx);
    const m = this.keep(new THREE.ShaderMaterial({
      side: THREE.DoubleSide, uniforms: { ...this.U, uMap: { value: frondTexture() } },
      vertexShader: `${BEND}${SHADE} attribute vec4 aB; uniform float uT, uFly; varying vec3 vL; varying vec2 vU; varying float vF, vS, vN;
        void main(){ float g = clamp((uT - aB.y - uFly * .72) / 1.3, 0., 1.); g = g * g * (3. - 2. * g); vec3 p = mix(vec3(0., aB.x, 0.), position, g); p = bend(p);
          vec4 w = modelMatrix * vec4(p, 1.); vec3 n = normalize(mat3(modelMatrix) * normal); vL = shade(w.xyz, n, mix(.30, 1., aB.z * aB.z)); vU = uv; vS = aB.z; vN = n.y; vec4 mv = viewMatrix * w; vF = -mv.z; gl_Position = projectionMatrix * mv; if (g <= 0.) gl_Position = vec4(2., 2., 2., 1.); }`,
      fragmentShader: `uniform sampler2D uMap; uniform float uSnow, uFogD; uniform vec3 uFogC; varying vec3 vL; varying vec2 vU; varying float vF, vS, vN;
        void main(){ vec4 t = texture2D(uMap, vU); if (t.a < .42) discard; vec3 c = mix(vec3(.006,.036,.032), vec3(.026,.115,.072), t.r) * (.65 + .7 * vS);
          float s = smoothstep(.36, .70, t.g * (.5 + .7 * max(vN, 0.)) * uSnow * (.40 + .72 * vS)); c = mix(c, vec3(.74,.84,1.), s * .8); c *= vL * 1.45;
          c = mix(uFogC, c, exp(-pow(vF * uFogD, 2.))); gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    }));
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; this.root.add(mesh);
  }

  /* ---------- chữ ---------- */
  when(y, a) { const h = clamp((y - .5) / (TREE_H - .5)); return (Math.pow(h, .9) * .95 + ((a % TAU + TAU) % TAU) / TAU * .05) * this.span; }

  atlas() {
    const uniq = [...new Set(this.glyphs)], C = 128, cols = 8, rows = 4, c = makeCanvas(C * cols, C * rows), g = c.getContext('2d');
    g.textAlign = 'center'; g.lineJoin = 'round'; this.cell = new Map(); this.adv = new Map();
    uniq.forEach((ch, i) => {
      const x = (i % cols + .5) * C, y = (Math.floor(i / cols) + .5) * C; g.font = `400 80px ${DISPLAY_FONT}`;
      const m = g.measureText(ch), up = m.actualBoundingBoxAscent, dn = m.actualBoundingBoxDescent, k = Math.min(1, 104 / (up + dn), 108 / m.width); this.adv.set(ch, m.width / C);
      g.save(); g.translate(x, y); g.scale(k, k); const oy = k < 1 ? (up - dn) / 2 : 27; g.strokeStyle = '#0f0'; g.lineWidth = 11; g.strokeText(ch, 0, oy); g.fillStyle = '#ff0'; g.strokeStyle = '#ff0'; g.lineWidth = 2; g.fillText(ch, 0, oy); g.strokeText(ch, 0, oy); g.restore();
      this.cell.set(ch, [(i % cols) / cols, 1 - (Math.floor(i / cols) + 1) / rows]);
    });
    const t = this.keep(new THREE.CanvasTexture(c)); t.anisotropy = 4; return t;
  }

  buildLetters() {
    const map = this.atlas(), r = this.rnd, list = [], total = this.opt.light ? 3000 : 5200, sumL = this.branches.reduce((s, b) => s + b.L, 0);
    for (const b of this.branches) {
      const n = Math.round(total * b.L / sumL);
      for (let i = 0; i < n; i++) {
        const s = .3 + .74 * Math.pow((i + r()) / n, .72), w = b.L * .36 * (1.06 - s) + .09, side = (r() * 2 - 1) * w, p = this.along(b, s, side);
        p[1] += .05 + (r() - .3) * .16; const j = (r() - .5) * .75, nx = Math.sin(b.a + j + side * .3), nz = Math.cos(b.a + j + side * .3), ny = .3 + r() * .38;
        list.push({ p, n: [nx, ny, nz], s: (.17 + r() * .07) * lerp(1.1, .72, b.q), k: b.k, b: s > .78 ? 1 : 0, a: ((b.a + side) % TAU + TAU) % TAU, kind: 0, d: clamp(s) });
      }
    }
    list.sort((x, y) => x.k - y.k || x.b - y.b || x.a - y.a);
    list.forEach((l, i) => { l.c = this.glyphs[i % this.glyphs.length]; });
    this.leafCount = list.length;

    /* Dải chữ vàng: tên viết liền mạch, quấn quanh cây xen giữa các vòng đèn */
    let y = .98, a = .2, gi = 0, gold = 0; const size = .37;
    while (y < 5.55) {
      const ch = this.chars[gi % this.chars.length], end = gi % this.chars.length === this.chars.length - 1, h = (y - .55) / (TREE_H - .55), R = spread(h) * .97 + .13, S = size * lerp(1.08, .62, h);
      const wd = (ch.trim() ? this.adv.get(ch) : .28) * S * 1.04 + (end ? S * .55 : 0), da = wd / R;
      if (ch.trim()) { const at = a + (ch.trim() ? this.adv.get(ch) * S / 2 / R : 0); list.push({ c: ch, p: [Math.sin(at) * R, y - .1 - .06 * Math.sin(at * 4), Math.cos(at) * R], n: [Math.sin(at), .2, Math.cos(at)], s: S, kind: 1, a: at, d: 1 }); }
      a += da; y += da / TAU * lerp(1.16, .72, h); gi++; if (end) gold++;
    }
    this.nameCount = Math.floor(this.leafCount / this.glyphs.length) + gold;

    const n = list.length, F = (k, f) => { const arr = new Float32Array(n * k); list.forEach((l, i) => arr.set(f(l, i), i * k)); return new THREE.InstancedBufferAttribute(arr, k); };
    const where = this.opt.snowLetters, col = new THREE.Color(), pal = ['#2f9a63', '#43b577', '#5fcf8f', '#238a62', '#8fe3ae'];
    const g = this.keep(new THREE.InstancedBufferGeometry()), q = this.keep(new THREE.PlaneGeometry(1, 1)); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv; g.instanceCount = n;
    g.setAttribute('aEnd', F(3, l => l.p)); g.setAttribute('aNor', F(3, l => { const k = Math.hypot(...l.n); return l.n.map(v => v / k); }));
    g.setAttribute('aCell', F(2, l => this.cell.get(l.c)));
    g.setAttribute('aDat', F(4, l => [l.s, this.when(l.p[1], l.a) + r() * .55, l.kind, r()]));
    g.setAttribute('aFrom', F(3, (l, i) => { const opts = where.filter(w => w.c === l.c), w = opts.length ? opts[i % opts.length] : where[0]; return [w.x + (r() - .5) * w.w * .7, .1 - LIFT, w.z + (r() - .5) * .75]; }));
    g.setAttribute('aCol', F(4, l => { const f = r(); col.set(l.kind ? '#ffc766' : f < .16 ? '#eaf3ff' : pal[Math.floor(r() * pal.length)]); return [col.r, col.g, col.b, l.d]; }));
    const m = this.keep(new THREE.ShaderMaterial({
      uniforms: { ...this.U, uMap: { value: map } }, side: THREE.FrontSide,
      vertexShader: `${BEND}${SHADE} attribute vec3 aEnd, aNor, aFrom; attribute vec2 aCell; attribute vec4 aDat, aCol; uniform float uT, uFly; varying vec2 vU; varying vec3 vC, vE; varying float vF;
        void main(){
          float q = clamp((uT - aDat.y) / uFly, 0., 1.), e = q * q * (3. - 2. * q);
          vec3 E = bend(aEnd); float aE = atan(E.x, E.z), rE = length(E.xz);
          float rb = floor(aDat.w * 4.), jt = fract(aDat.w * 4.) - .5;                                  // bốn dòng chữ xoắn ốc chạy lên
          float a = rb * 1.5708 + uT * .9 + e * 5.6, lk = smoothstep(.70, 1., e); a += atan(sin(aE - a), cos(aE - a)) * lk;
          float R = mix(max(mix(2.75, rE + .55, e), rE + .35), rE, lk);
          vec3 sp = vec3(sin(a) * R, mix(-.4, E.y, e) + sin(e * 3.1416) * 2.5 * (1. - .75 * E.y / 6.4) + jt * .3 * (1. - lk) * smoothstep(0., .2, e), cos(a) * R);
          vec3 P = mix(aFrom + vec3(0., sin(min(q * 6., 1.) * 3.1416) * .35, 0.), sp, smoothstep(0., .2, e)); if (q >= 1.) P = E;
          vec3 N = normalize(mix(vec3(sin(a), .22, cos(a)), aNor, smoothstep(.75, 1., e)));
          float fl = uGust * sin(uTime * 13. + aDat.w * 40.) * .35 * (1. - aDat.z); N = normalize(N + vec3(fl, 0., -fl));
          vec3 X = normalize(cross(vec3(0., 1., 0.), N)), Y = cross(N, X); float s = aDat.x * mix(1.5, 1., smoothstep(0., .3, e)) * smoothstep(0., .05, q);
          P += (X * position.x + Y * position.y) * s * mix(1.35, 1.28, aDat.z);
          vec4 w = modelMatrix * vec4(P, 1.); vec3 n = normalize(mat3(modelMatrix) * N); float fly = 1. - smoothstep(.82, 1., q);
          vC = aCol.rgb * shade(w.xyz, n, mix(.32, 1.05, aCol.a * aCol.a)) * 1.55;
          float tw = .85 + .15 * sin(uTime * 2.2 + aEnd.y * 3. + aE * 2.);
          vE = mix(vec3(0.), vec3(1.,.56,.17) * .75, fly) + aDat.z * vec3(1.,.58,.20) * (.30 + .40 * uLit) * tw;
          vU = aCell + uv * vec2(.125, .25); vec4 mv = viewMatrix * w; vF = -mv.z; gl_Position = projectionMatrix * mv; vec4 nr = projectionMatrix * vec4(mv.xy, mv.z + .24, 1.); gl_Position.z = nr.z / nr.w * gl_Position.w; if (q <= 0.) gl_Position = vec4(2., 2., 2., 1.);
        }`,
      fragmentShader: `uniform sampler2D uMap; uniform vec3 uFogC; uniform float uFogD; varying vec2 vU; varying vec3 vC, vE; varying float vF;
        void main(){ vec4 t = texture2D(uMap, vU); if (t.a < .45) discard; float f = smoothstep(.25, .75, t.r); vec3 c = mix(vC * .10 + vec3(.004,.016,.02), vC + vE, f);
          c = mix(uFogC, c, exp(-pow(vF * uFogD, 2.))); gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    }));
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; this.root.add(mesh);
  }

  /* ---------- dải đèn lãng mạn ---------- */
  buildLights() {
    const N = this.opt.light ? 250 : 360, turns = 8, pos = [], dat = [], line = [], r = this.rnd, steps = 900;
    const at = q => { const y = .72 + Math.pow(q, .9) * 5.35, h = (y - .55) / (TREE_H - .55), a = Math.pow(q, .86) * turns * TAU, R = spread(h) * .98 + .07; return [Math.sin(a) * R, y + Math.sin(a * 5) * .045 * (1 - h), Math.cos(a) * R]; };
    let acc = 0, prev = at(0); const len = [0]; for (let i = 1; i <= steps; i++) { const p = at(i / steps); acc += Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]); len.push(acc); prev = p; }
    for (let i = 0, j = 0; i < N; i++) { const d = (i + .5) / N * acc; while (len[j] < d) j++; const p = at(j / steps); pos.push(...p); dat.push(i / N, r(), i % 7 === 3 ? 1 : 0, .85 + r() * .4); }
    for (let i = 0; i <= steps; i++) line.push(...at(i / steps));
    const g = this.keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aDat', new THREE.Float32BufferAttribute(dat, 4));
    const m = this.keep(new THREE.ShaderMaterial({
      uniforms: this.U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `${BEND} attribute vec4 aDat; uniform float uBulb, uPx; varying vec3 vC; varying float vA;
        void main(){ vec3 p = bend(position); p.xz *= 1.015; vec4 mv = modelViewMatrix * vec4(p, 1.); float on = smoothstep(aDat.x, aDat.x + .03, uBulb), pop = on * (1. - smoothstep(aDat.x + .03, aDat.x + .16, uBulb)), near = 0.;
          for (int i = 0; i < 4; i++) { vec3 d = position - uTouch[i].xyz; near += abs(uTouch[i].w) * exp(-dot(d, d) * 1.6); }
          float tw = .72 + .28 * sin(uTime * (1.1 + aDat.y * 1.8) + aDat.y * 50.); vA = on * (tw + pop * 1.1 + min(near, 1.) * .8);
          vC = mix(vec3(1.,.55,.18), vec3(1.,.30,.24), aDat.z); gl_PointSize = uPx * aDat.w * (.42 + pop * .22) / -mv.z; gl_Position = projectionMatrix * mv; vec4 nr = projectionMatrix * vec4(mv.xy, mv.z + .3, 1.); gl_Position.z = nr.z / nr.w * gl_Position.w; }`,
      fragmentShader: `varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard; float h = pow(1. - d, 2.6); vec3 c = vC * h * .62 + vec3(1.,.86,.60) * smoothstep(.22, .10, d); gl_FragColor = vec4(c * vA, 1.); }`
    }));
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 4; this.root.add(pts);
    const lg = this.keep(new THREE.BufferGeometry()); lg.setAttribute('position', new THREE.Float32BufferAttribute(line, 3)); lg.setAttribute('aQ', new THREE.Float32BufferAttribute(line.filter((_, i) => i % 3 === 0).map((_, i) => i / steps), 1));
    const lm = this.keep(new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, vertexShader: `${BEND} attribute float aQ; varying float vQ; void main(){ vQ = aQ; gl_Position = projectionMatrix * modelViewMatrix * vec4(bend(position), 1.); }`, fragmentShader: 'varying float vQ; uniform float uBulb; void main(){ if (vQ > uBulb) discard; gl_FragColor = vec4(.95,.62,.30,.5); }' }));
    const l = new THREE.Line(lg, lm); l.frustumCulled = false; this.root.add(l);
  }

  /* ---------- quả châu đung đưa thật ---------- */
  buildOrnaments() {
    const r = this.rnd, ball = this.keep(new THREE.SphereGeometry(1, 24, 16)), cap = this.keep(new THREE.CylinderGeometry(.22, .22, .26, 10));
    const cols = [['#b3122a', .25], ['#e6a73c', .9], ['#dcecff', .35], ['#14506b', .4], ['#c2410f', .3]], first = hashName(this.name) % cols.length;
    const kinds = cols.map(([c, m]) => [this.keep(bake([{ geo: ball, color: c, at: [0, -1.35, 0] }, { geo: cap, color: '#e8b65a', at: [0, -.3, 0] }])), this.keep(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: m, roughness: .13, envMapIntensity: 1.5 }))]);
    this.pile = new GiftPile(this.opt.scene, r);
    /* Cứ một quả châu trơn lại đến một món khác: kẹo gậy, tất, chuông, bánh gừng, bông tuyết, tim, trống, hộp quà... */
    this.balls = []; const pick = this.branches.filter(b => b.k % 2 === 1 && b.q < .92);
    let last = -9, n = 0, h = first;
    pick.forEach((b, i) => {
      if (Math.abs(b.a - last) < .3 || r() < .06) return; last = b.a;
      const fancy = n++ % 5 > 1, R = lerp(.17, .105, b.q) * (.85 + r() * .3) * (fancy ? 1.55 : 1), g = new THREE.Group(), s = fancy ? Props.HANG[h++ % Props.HANG.length]() : new THREE.Mesh(...kinds[(i + first) % kinds.length]); s.scale.setScalar(R); s.rotation.y = b.a + (fancy ? (r() - .5) * .5 : 0); g.add(s);
      const p = this.along(b, 1); g.visible = false; this.root.add(g);
      this.balls.push({ g, p: new THREE.Vector3(p[0] * 1.03 + Math.sin(b.a) * (fancy ? .13 : .05), p[1] - .02, p[2] * 1.03 + Math.cos(b.a) * (fancy ? .13 : .05)), ax: 0, az: 0, vx: 0, vz: 0, o: r(), w: 5 + r() * 2 });
    });
  }

  buildStar() {
    const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + Math.PI / 2, R = i % 2 ? .17 : .4; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); }
    const g = this.keep(new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelThickness: .09, bevelSize: .07, bevelSegments: 1 })); g.translate(0, 0, -.025);
    const m = this.keep(new THREE.MeshStandardMaterial({ color: '#ffc45c', emissive: '#ff8a1c', emissiveIntensity: .6, metalness: .5, roughness: .28, flatShading: true }));
    this.star = new THREE.Group(); this.star.add(new THREE.Mesh(g, m)); this.tex = this.keep(glowTexture('255,196,110', .05));
    this.halo = glowSprite(this.tex, 4.2, .8); this.star.add(this.halo); this.star.visible = false; this.root.add(this.star);
    this.lamp = new THREE.PointLight('#ffb05a', 0, 13, 1.5); this.lamp.position.set(0, 1.6, 2.6); this.root.add(this.lamp);
  }

  /* ---------- chạm ---------- */
  bendJS(v) {
    const U = this.U, t = U.uTime.value, h = clamp(v.y / TREE_H), r = Math.hypot(v.x, v.z), G = U.uGust.value;
    v.y += Math.sin(t * 1.35 + v.x * 1.7 + v.z * 1.4) * .014 * r;
    const k = G * (.04 + .085 * r); v.x += U.uWind.value.x * k; v.z += U.uWind.value.y * k;
    U.uTouch.value.forEach((q, i) => { if (Math.abs(q.w) < .002) return; const d = (v.x - q.x) ** 2 + (v.y - q.y) ** 2 + (v.z - q.z) ** 2; v.addScaledVector(U.uPush.value[i], q.w * Math.exp(-d * 1.35)); });
    v.x += U.uSway.value.x * h * h * 1.25; v.z += U.uSway.value.y * h * h * 1.25; return v;
  }
  /* point, dir ở toạ độ thế giới; id giữ nguyên trong suốt một lần chạm */
  touch(slot, point, dir, strength) {
    const p = this.root.worldToLocal(point.clone()), d = dir.clone().transformDirection(this.root.matrixWorld.clone().invert());
    const T = this.touches[slot], q = this.U.uTouch.value[slot], u = this.U.uPush.value[slot];
    const fresh = Math.abs(T.a) < .05 && !T.hold; if (fresh) q.set(p.x, p.y, p.z, q.w); else { q.x = lerp(q.x, p.x, .45); q.y = lerp(q.y, p.y, .45); q.z = lerp(q.z, p.z, .45); }
    u.copy(d).multiplyScalar(.7).add(new THREE.Vector3(0, -.4, 0)); T.hold = 1; T.goal = strength;
  }
  poke(point, dir, power = 1) {                             // cú chạm dứt khoát: cả cây rung, quả châu văng
    const p = this.root.worldToLocal(point.clone()), d = dir.clone().transformDirection(this.root.matrixWorld.clone().invert()), h = clamp(p.y / TREE_H) + .25;
    this.sway.vx += d.x * 1.5 * power * h; this.sway.vz += d.z * 1.5 * power * h;
    for (const b of this.balls) { const k = Math.exp(-b.p.distanceToSquared(p) * .7) * 5 * power; b.vx += (d.x + (Math.random() - .5)) * k; b.vz += (d.z + (Math.random() - .5)) * k; }
    this.U.uSnow.value = Math.max(.35, this.U.uSnow.value - .1 * power);
  }
  release(slot) { this.touches[slot].hold = 0; this.touches[slot].goal = 0; }

  update(dt, t, s) {
    const U = this.U, c = Math.cos(this.root.rotation.y), sn = Math.sin(this.root.rotation.y);
    U.uTime.value = t; U.uGust.value = damp(U.uGust.value, Air.gust, 6, dt); U.uT.value = s.time; U.uBulb.value = s.bulb; U.uLit.value = damp(U.uLit.value, s.bulb, 3, dt) * (1);
    const wx = Air.dir * c, wz = Air.dir * sn; U.uWind.value.set(wx, wz);                 // gió đổi sang hệ trục của cây
    U.uSnow.value = Math.min(1, U.uSnow.value + dt * .012);
    for (let i = 0; i < 4; i++) { const T = this.touches[i]; T.v += ((T.goal - T.a) * (T.hold ? 130 : 95) - T.v * (T.hold ? 16 : 4.6)) * dt; T.a += T.v * dt; U.uTouch.value[i].w = T.a; }
    const S = this.sway, push = U.uGust.value * (.5 + .14 * Math.sin(t * 2.7));
    S.vx += ((wx * push - S.x) * 26 - S.vx * 2.1) * dt; S.vz += ((wz * push - S.z) * 26 - S.vz * 2.1) * dt; S.x += S.vx * dt; S.z += S.vz * dt;
    U.uSway.value.set(clamp(S.x, -.6, .6), clamp(S.z, -.6, .6));
    const v = new THREE.Vector3();
    for (const b of this.balls) {
      const e = clamp((s.balls - b.o * .7) / .3); b.g.visible = e > 0; if (!b.g.visible) continue;
      b.vx += (-b.ax * b.w * 6 - b.vx * 1.3 + wx * U.uGust.value * 9 + S.vx * 2 + Math.sin(t * 1.2 + b.o * 9) * .25) * dt; b.vz += (-b.az * b.w * 6 - b.vz * 1.3 + wz * U.uGust.value * 9 + S.vz * 2) * dt;
      b.ax = clamp(b.ax + b.vx * dt, -1.1, 1.1); b.az = clamp(b.az + b.vz * dt, -1.1, 1.1);
      b.g.position.copy(this.bendJS(v.copy(b.p))); b.g.rotation.set(-b.az, 0, b.ax); b.g.scale.setScalar(Math.max(.01, easeBack(e)));
    }
    this.pile.show(s.balls);
    this.star.visible = s.star > 0;
    if (s.star > 0) {
      const e = easeInOut(clamp(s.star)); this.star.position.copy(this.bendJS(v.set(0, TREE_H + .22, 0))); this.star.position.y += (1 - e) * 3.4; this.star.rotation.set(0, -this.root.rotation.y + Math.sin(t * .7) * .35 + (1 - e) * 9, -U.uSway.value.x * .5);
      const big = 1 + Math.sin(t * 2) * .05; this.halo.scale.setScalar(4.3 * big * e); this.halo.material.opacity = .78 * e;
    }
    this.lamp.intensity = 34 * U.uLit.value;
  }
}
