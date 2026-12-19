/* Hồ nhỏ đóng băng bên trái nhà gỗ: mặt băng nứt chân chim, bọt khí kẹt dưới lớp băng,
   soi bóng rừng, trăng, lửa trại và đèn lồng; quanh bờ có tuyết, đá và lau khô. */
class Pond {
  constructor(scene, world) {
    this.world = world; const P = Props, { x: X, z: Z, rx, rz } = POND, y0 = Ground.y(X, Z), N = 96;
    const edge = a => 1 + .075 * Math.sin(a * 2 + 1.1) + .05 * Math.sin(a * 3 + 2.6) + .028 * Math.sin(a * 5 + .4);
    /* các vòng đồng tâm: list gồm [bán kính, cao] hoặc hàm theo góc */
    const rings = (rows, high) => { const pos = [], rad = [], idx = []; rows.forEach((e, j) => { for (let i = 0; i <= N; i++) { const a = i / N * TAU, k = e * edge(a); pos.push(Math.sin(a) * rx * k, high(e, a), Math.cos(a) * rz * k); rad.push(e); if (j && i < N) { const b = j * (N + 1) + i, c = b - N - 1; idx.push(c, b, c + 1, c + 1, b, b + 1); } } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(rad, 1)); g.setIndex(idx); g.computeVertexNormals(); return g; };

    this.u = { uT: { value: 0 }, uFire: { value: new THREE.Vector3() }, uFirePow: { value: 1 }, uLamp: { value: new THREE.Vector3(-9.3, Ground.y(-9.6, -2.2) + 1.18, -2.2) }, uMoon: { value: new THREE.Vector3() }, uFlash: { value: 0 }, uFlashC: { value: new THREE.Color() }, uFogC: { value: FOG }, uFogD: { value: FOG_DENSITY } };
    const ice = new THREE.Mesh(rings([0, .25, .5, .75, .9, 1.04], () => 0), new THREE.ShaderMaterial({
      uniforms: this.u,
      vertexShader: 'attribute float aE; varying float vE; varying vec3 vW; void main(){ vE = aE; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying float vE; varying vec3 vW; uniform vec3 uFire, uLamp, uMoon, uFlashC, uFogC; uniform float uT, uFirePow, uFlash, uFogD; ${NOISE}
        vec2 h2(vec2 p){ return vec2(hash(p), hash(p + 17.3)); }
        float crack(vec2 p, float w){ vec2 fw = fwidth(p); float aa = max(fw.x, fw.y) * 3.2, W = max(w, aa); p += (vec2(noise(p * 1.7), noise(p * 1.7 + 9.)) - .5) * .55; vec2 c = floor(p), f = fract(p); float a = 9., b = 9.;
          for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j); float d = length(g + h2(c + g) - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
          return smoothstep(W, 0., b - a) * min(1., .25 + w / W); }      // nét mảnh hơn một điểm ảnh thì nới ra và làm nhạt
        float glow(vec3 R, vec3 at, float tight){ vec3 d = at - vW; float l = length(d); return pow(max(dot(R, d / l), 0.), tight) / (1. + l * .12); }
        void main(){
          vec3 V = normalize(cameraPosition - vW); vec2 p = vW.xz, deep = p - V.xz / max(V.y, .12) * .07;
          float big = fbm(p * .8 + 3.), fine = fbm(p * 3.1 + 8.);
          float rim = smoothstep(.55, 1., vE + (fine - .47) * .35);
          vec3 c = mix(vec3(.010,.075,.150), vec3(.050,.215,.325), smoothstep(.2, .75, fbm(deep * 1.1) + rim * .45));   // nước sâu nhìn qua băng
          float k1 = crack(p * .95, .045), k2 = crack(deep * 1.0 + 4., .10) * .45, k3 = crack(p * 2.6 + 7., .05) * smoothstep(.42, .62, big);
          c += vec3(.42,.66,.80) * (k1 * .75 + k2 * .35 + k3 * .40);
          vec2 q = deep * 3.6, cell = floor(q); float ba = max(.06, max(fwidth(p).x, fwidth(p).y) * 5.5), b = length(fract(q) - .25 - h2(cell) * .5) - .05 - .13 * hash(cell + 3.);
          c += vec3(.36,.58,.70) * (smoothstep(ba, 0., abs(b)) * .5 * min(1., .06 / ba) + smoothstep(ba, -.1, b) * .20) * step(.60, hash(cell + 8.));
          /* bóng phản chiếu, hơi nhoè theo mặt băng gợn */
          vec3 n = normalize(vec3((fbm(p * 2.2) - .47) * .10, 1., (fbm(p * 2.2 + 5.) - .47) * .16)), R = reflect(-V, n);
          float tree = .30 + .13 * noise(vec2(atan(R.x, -R.z) * 15., 2.)) ; vec3 env = mix(vec3(.018,.070,.095), mix(vec3(.16,.30,.50), vec3(.07,.16,.34), smoothstep(.3, .9, R.y)), smoothstep(tree - .05, tree + .06, R.y));
          env += vec3(1.,.93,.66) * (pow(max(dot(R, uMoon), 0.), 60.) * .9 + pow(max(dot(R, uMoon), 0.), 7.) * .10);
          env += vec3(1.,.46,.13) * uFirePow * (glow(R, uFire, 22.) * 2.2 + glow(R, uFire, 5.) * .70) + vec3(1.,.62,.25) * (glow(R, uLamp, 150.) * 1.6 + glow(R, uLamp, 22.) * .40);
          float F = .10 + .62 * pow(1. - max(dot(V, n), 0.), 2.4); c = mix(c, env, F * (1. - rim * .55)) + env * .12;
          /* tuyết bụi vương trên mặt băng, dày dần vào bờ */
          float dust = max(smoothstep(.56, .74, fbm(p * vec2(1.1, 2.3) + 12.) + rim * .10) * .55, smoothstep(.80, 1.02, vE + (fine - .47) * .32));
          vec3 f = uFire - vW; vec3 snow = vec3(.34,.42,.62) + vec3(1.,.48,.20) * uFirePow * 2.6 / (4. + dot(f, f)); c = mix(c, snow, dust);
          float sp = hash(floor(p * 46.)); c += vec3(.8,.92,1.) * step(.9955, sp) * pow(.5 + .5 * sin(uT * 2. + sp * 900.), 6.) * .8; c += uFlashC * uFlash * .16;
          float z = length(cameraPosition - vW); c = mix(uFogC, c, exp(-pow(z * uFogD, 2.)));
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    })); ice.position.set(X, y0 + .03, Z); scene.add(ice);

    /* bờ tuyết: gờ thấp, mấp mô */
    const bank = new THREE.Mesh(rings([.97, 1.02, 1.08, 1.16, 1.26, 1.38, 1.52], (e, a) => { const q = (e - .97) / .55, lump = .8 + .28 * Math.sin(a * 4 + 1) + .18 * Math.sin(a * 9 + 2) + .1 * Math.sin(a * 17); return -.02 + .13 * lump * Math.pow(Math.sin(Math.PI * Math.pow(q, .55)), 1.2) - .05 * q * q; }), new THREE.MeshLambertMaterial({ color: '#e2ecff' }));
    bank.position.set(X, y0 + .03, Z); scene.add(bank);

    /* đá phủ tuyết và lau khô */
    const r = seeded(9), parts = [], at = (a, e) => [Math.sin(a) * rx * edge(a) * e, 0, Math.cos(a) * rz * edge(a) * e], rock = new THREE.DodecahedronGeometry(1, 0), ball = P.ball(), rod = P.rod();
    for (const [a, e, s] of [[-2.5, 1.12, .20], [-2.28, 1.2, .13], [1.95, 1.14, .17], [2.16, 1.1, .11], [-.95, 1.16, .15], [-1.12, 1.12, .09]]) { const [x, , z] = at(a, e), t = r() * 3; parts.push({ geo: rock, color: '#59657f', at: [x, s * .45, z], rot: [t, t * 2, 0], scale: [s * 1.25, s * .85, s] }, { geo: ball, color: '#eef4ff', at: [x, s * .98, z], scale: [s * .95, s * .34, s * .8] }); }
    for (const a0 of [Math.PI - .25, Math.PI + .85, -1.45]) for (let i = 0; i < 7; i++) {
      const [x, , z] = at(a0 + (r() - .5) * .34, 1.05 + r() * .12), h = .5 + r() * .5, lx = (r() - .5) * .34, lz = (r() - .5) * .2; parts.push({ geo: rod, color: i % 2 ? '#a98c5d' : '#8d7248', at: [x + Math.sin(lx) * h / 2, h / 2, z], rot: [lz, 0, -lx], scale: [.011, h, .011] });
      if (i < 4) { const tx = x + Math.sin(lx) * h, tz = z + Math.sin(lz) * h; parts.push({ geo: ball, color: '#6a4126', at: [tx, h * .98, tz], rot: [lz, 0, -lx], scale: [.036, .115, .036] }, { geo: ball, color: '#eef4ff', at: [tx, h * .98 + .10, tz], scale: [.038, .03, .038] }); }
    }
    this.deco = new THREE.Mesh(bake(parts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 })); this.deco.position.set(X, y0 + .03, Z); scene.add(this.deco);
  }
  update(t, power) { const u = this.u, w = this.world; u.uT.value = t; u.uFire.value.copy(w.fire.position); u.uFire.value.y += .8; u.uFirePow.value = power; u.uMoon.value.copy(w.skyMesh.material.uniforms.uMoon.value).normalize(); u.uFlash.value = w.flash.intensity; u.uFlashC.value.copy(w.flash.color); }
}
