/* Khu rừng đêm: bầu trời, núi, rừng thông, đồng tuyết, nhà gỗ, lửa trại và đèn lồng.
   Xanh lạnh của tuyết và trăng đặt cạnh những vũng sáng vàng ấm. */
const NOISE = `
  float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }`;
const FOG = new THREE.Color('#1d4168'), FOG_DENSITY = .024;

const POND = { x: -9.15, z: 1.75, rx: 1.85, rz: 1.5 };     // hồ băng: nền quanh hồ được san phẳng

const Ground = {
  y(x, z) { const e = Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz); return e > 2.2 ? this.raw(x, z) : lerp(this.raw(POND.x, POND.z), this.raw(x, z), smooth(1.45, 2.2, e)); },
  raw(x, z) {
    const r = Math.hypot(x, z), k = smooth(5.5, 17, r);
    const n = Math.sin(x * .31 + 1.3) * Math.cos(z * .27) + Math.sin(x * .13 - z * .19 + 2) * 1.2 + Math.sin(x * .7 + z * .6) * .18;
    return k * (n * .55 + .25) + Math.sin(x * 1.3 + z * .8) * .018 * (1 - k);
  }
};

class World {
  constructor(scene, light) {
    this.scene = scene; this.light = light;
    this.warm = glowTexture('255,176,92'); this.soft = glowTexture('220,232,255', .02);
    this.shadowTex = this.makeShadow();
    this.sky(); this.ground(); this.forest(); this.cabin(); this.campfire(); this.lanterns(); this.dressing = new Dressing(scene, this); this.pond = new Pond(scene, this);

    const moon = new THREE.DirectionalLight('#8fbaff', .8); moon.position.set(7, 11, 5); scene.add(moon);
    scene.add(new THREE.HemisphereLight('#5d8fd0', '#1c2c4c', .62));
    this.flash = new THREE.HemisphereLight('#ffffff', '#ffffff', 0); scene.add(this.flash);
  }

  makeShadow() {
    const c = makeCanvas(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(8,22,52,.75)'); r.addColorStop(.5, 'rgba(8,22,52,.4)'); r.addColorStop(1, 'rgba(8,22,52,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  }
  shadow(size) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: this.shadowTex, transparent: true, depthWrite: false, fog: false }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 1; return m;
  }

  sky() {
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uT: { value: 0 }, uMoon: { value: new THREE.Vector3(.25, .25, -1) }, uMoonR: { value: .052 } },
      vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec3 vD; uniform float uT; uniform vec3 uMoon; uniform float uMoonR; ${NOISE}
        void main(){
          vec3 d = normalize(vD); float y = d.y, a = atan(d.x, -d.z);
          vec3 col = mix(vec3(.018,.058,.145), vec3(.004,.012,.042), smoothstep(.08, .62, y));
          col = mix(vec3(.050,.135,.245), col, smoothstep(-.02, .24, y));
          float west = exp(-pow((a + .25) * 1.1, 2.));                        // ráng chiều còn sót lại
          col += vec3(.95,.42,.16) * exp(-max(y, 0.) * 12.) * west * .34;
          vec2 g = vec2(a * 46., y * 60.), id = floor(g); float h = hash(id);   // sao
          vec2 o = fract(g) - .5 - (vec2(hash(id + 3.), hash(id + 7.)) - .5) * .6;
          float tw = .65 + .35 * sin(uT * (1. + h * 3.) + h * 40.);
          col += vec3(.8,.9,1.) * smoothstep(.10, .0, length(o)) * step(.82, h) * tw * smoothstep(.12, .4, y);
          vec3 md = normalize(uMoon); float m = dot(d, md);       // trăng
          /* trăng tròn vàng kem, quầng xanh sáng toả rộng, mảng tối vẽ gọn như tranh */
          float ang = acos(clamp(m, -1., 1.)), k = ang / uMoonR;
          col += vec3(.16,.36,.78) * exp(-ang * 4.2) * .34 + vec3(.42,.62,1.) * exp(-max(ang - uMoonR, 0.) * 17.) * .30 + vec3(1.,.94,.66) * exp(-max(ang - uMoonR, 0.) * 70.) * .38;
          if (k < 1.1) {
            vec3 ux = normalize(cross(vec3(0., 1., 0.), md)), uy = cross(md, ux); vec2 p = vec2(dot(d, ux), dot(d, uy)) / uMoonR;
            vec2 w = p + (vec2(fbm(p * 2.6 + 3.), fbm(p * 2.6 + 11.)) - .47) * .55;
            float sea = smoothstep(.50, .535, fbm(w * 1.55 + vec2(5.3, 2.1)) + .06 * (1. - length(p)));
            for (int i = 0; i < 7; i++) { float f = float(i); vec2 c = vec2(hash(vec2(f, 3.)), hash(vec2(f, 9.))) * 1.5 - .75; sea = max(sea, smoothstep(1., .82, length(w - c) / (.05 + .07 * hash(vec2(f, 5.))))); }
            vec3 moon = mix(vec3(1., .945, .62), vec3(.80, .70, .36), sea * .62); moon = mix(moon, vec3(1., .98, .80), .28 * smoothstep(.9, .0, length(p - vec2(-.25, .25)))) * (1. - .10 * smoothstep(.6, 1., k));
            col = mix(col, moon, smoothstep(1., .975, k));
          }
          /* vài ngôi sao lớn bốn cánh */
          vec2 g4 = vec2(a * 9., y * 11.), i4 = floor(g4); float h4 = hash(i4 + 31.);
          if (h4 > .70 && k > 1.5) { vec2 o4 = abs(fract(g4) - .5 - (vec2(hash(i4 + 4.), hash(i4 + 6.)) - .5) * .6) / vec2(1., 1.2); float l4 = length(o4), z4 = .07 + .07 * fract(h4 * 13.);
            col += vec3(.86,.93,1.) * clamp(.0005 / (o4.x * o4.y + .0003), 0., 1.) * smoothstep(z4, z4 * .15, l4) * (.6 + .4 * sin(uT * (1. + h4) + h4 * 50.)) * smoothstep(.10, .2, y); }
          gl_FragColor = vec4(col, 1.);
          #include <colorspace_fragment>
        }`
    });
    this.skyMesh = new THREE.Mesh(new THREE.SphereGeometry(170, 40, 24), mat); this.skyMesh.renderOrder = 10;   // vẽ sau cùng để bỏ qua phần bị che
    this.scene.add(this.skyMesh);
  }

  ground() {
    const g = new THREE.PlaneGeometry(110, 80, 150, 110); g.rotateX(-Math.PI / 2); g.translate(0, 0, -16);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Ground.y(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    const c = makeCanvas(256, 256), x = c.getContext('2d'), im = x.createImageData(256, 256), r = seeded(4);
    for (let i = 0; i < im.data.length; i += 4) { const v = 120 + r() * 70 + (r() > .985 ? 65 : 0); im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    x.putImageData(im, 0, 0); x.filter = 'blur(1px)'; x.drawImage(c, 0, 0);
    const bump = new THREE.CanvasTexture(c); bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(34, 25);
    const mat = new THREE.MeshLambertMaterial({ color: '#e2ecff', bumpMap: bump, bumpScale: 1.4 });
    this.scene.add(new THREE.Mesh(g, mat));
  }

  forest() { this.mountains = buildMountains(this.light); this.scene.add(this.mountains); this.woods = buildForest(this.scene, this.light); }

  cabin() {
    const P = [], box = (w, h, d, color, at, rot) => P.push({ geo: new THREE.BoxGeometry(w, h, d), color, at, rot });
    const W = 3, D = 2.4, n = 7, R = .15, log = new THREE.CylinderGeometry(R, R, 1, 9);
    for (let i = 0; i < n; i++) {
      const y = .15 + i * R * 1.86, c = i % 2 ? '#7c4a2b' : '#8d5833';
      for (const z of [-D / 2, D / 2]) P.push({ geo: log, color: c, at: [0, y, z], rot: [0, 0, Math.PI / 2], scale: [1, W + .5, 1] });
      for (const x of [-W / 2, W / 2]) P.push({ geo: log, color: c, at: [x, y + R * .9, 0], rot: [Math.PI / 2, 0, 0], scale: [1, D + .5, 1] });
    }
    const gable = new THREE.BufferGeometry(), y1 = 2.0, y2 = 3.15;            // đầu hồi
    for (const z of [D / 2, -D / 2]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(z > 0 ? [-W / 2, y1, z, W / 2, y1, z, 0, y2, z] : [W / 2, y1, z, -W / 2, y1, z, 0, y2, z], 3)); g.computeVertexNormals(); P.push({ geo: g, color: '#74452a' }); }
    const sl = Math.atan2(y2 - y1, W / 2), len = Math.hypot(W / 2, y2 - y1) + .55;
    for (const d of [-1, 1]) {
      box(len, .1, D + .9, '#4d2f20', [d * (W / 4 + .1), (y1 + y2) / 2 - .02, 0], [0, 0, -d * sl]);
      box(len + .06, .24, D + 1.02, '#eef5ff', [d * (W / 4 + .13), (y1 + y2) / 2 + .16, 0], [0, 0, -d * sl]);
    }
    P.push({ geo: new THREE.CapsuleGeometry(.13, D + .8, 4, 8), color: '#eef5ff', at: [0, y2 + .16, 0], rot: [Math.PI / 2, 0, 0] });
    box(.42, 1.25, .42, '#6b5a58', [.85, 3.05, -.4]); box(.56, .16, .56, '#eef5ff', [.85, 3.72, -.4]);
    box(.62, 1.22, .12, '#4a2413', [-.15, .7, D / 2 + .13]); P.push({ geo: new THREE.TorusGeometry(.17, .06, 8, 20), color: '#2f7a56', at: [-.15, .98, D / 2 + .22] });
    for (const x of [-1.02, .88]) { box(.74, .74, .08, '#4d2f20', [x, 1.08, D / 2 + .13]); box(.86, .1, .2, '#eef5ff', [x, .68, D / 2 + .2]); }
    box(.6, .6, .08, '#4d2f20', [0, 2.42, D / 2 + .02]);
    const g = new THREE.Group(); g.add(new THREE.Mesh(bake(P), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, envMapIntensity: .4 })));
    const lit = new THREE.MeshBasicMaterial({ color: '#ffbf63', toneMapped: false });
    const bars = new THREE.MeshBasicMaterial({ color: '#5a3018' });
    for (const [x, y, s] of [[-1.02, 1.08, .58], [.88, 1.08, .58], [0, 2.42, .44]]) {
      const z = y > 2 ? D / 2 + .07 : D / 2 + .18, p = new THREE.Mesh(new THREE.PlaneGeometry(s, s), lit); p.position.set(x, y, z); g.add(p);
      for (const [w, h] of [[s, .045], [.045, s]]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), bars); b.position.set(x, y, z + .01); g.add(b); }
      const gl = glowSprite(this.warm, s * 5, .5); gl.position.set(x, y, z + .25); g.add(gl);
    }
    const l = new THREE.PointLight('#ff9f4a', 15, 12, 1.5); l.position.set(0, 1.1, D / 2 + 1.5); g.add(l);
    g.position.set(-7.9, Ground.y(-7.9, -7) - .08, -7); g.rotation.y = .52; g.scale.setScalar(1.08); this.scene.add(g); this.cabinGroup = g;

    this.smoke = Array.from({ length: 8 }, (_, i) => { const s = glowSprite(this.soft, 1, .2); s.material.blending = THREE.NormalBlending; s.userData.q = i / 8; this.scene.add(s); return s; });
    const top = new THREE.Vector3(.85, 3.9, -.4).applyMatrix4((g.updateMatrixWorld(), g.matrixWorld)); this.chimney = top;
  }

  campfire() {
    const P = [], bark = '#5e3a26';
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; P.push({ geo: new THREE.CylinderGeometry(.065, .085, .95, 7), color: i % 2 ? bark : '#70462e', at: [Math.sin(a) * .2, .25, Math.cos(a) * .2], rot: [Math.cos(a) * -.75, 0, Math.sin(a) * .75] }); }
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; P.push({ geo: new THREE.IcosahedronGeometry(.15, 0), color: i % 3 ? '#7d8798' : '#98a3b5', at: [Math.sin(a) * .58, .05, Math.cos(a) * .58], rot: [a, a * 2, 0], scale: [1.1, .85, 1] }); }
    const g = new THREE.Group(); g.add(new THREE.Mesh(bake(P), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })));
    this.flameU = { uT: { value: 0 }, uLean: { value: 0 } };
    this.flame = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.9), new THREE.ShaderMaterial({
      uniforms: this.flameU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 vU; uniform float uT, uLean; ${NOISE}
        void main(){ float y = vU.y; float x = (vU.x - .5) * 2. - uLean * y * y * .75;
          x += (noise(vec2(y * 3. - uT * 2.6, 1.)) - .5) * .5 * y;
          float n = fbm(vec2(x * 2.4, y * 2.2 - uT * 2.3)); float w = .62 * pow(1. - y, .62) * smoothstep(-.06, .16, y) + .001;
          float b = 1. - abs(x) / w; b = b + (n - .5) * 1.5 * (.35 + y); float f = smoothstep(.0, .5, b) * smoothstep(1., .55, y + (n - .5) * .5);
          vec3 c = mix(vec3(1.,.20,.03), vec3(1.,.55,.10), smoothstep(.1,.55,b)); c = mix(c, vec3(1.,.90,.55), smoothstep(.5,1.05,b - y * .5));
          gl_FragColor = vec4(c * f, f); }`
    }));
    this.flame.position.y = .98; g.add(this.flame);
    this.fireGlow = glowSprite(this.warm, 5.4, .55); this.fireGlow.position.y = .7; this.fireGlow.material.depthTest = false; g.add(this.fireGlow);
    this.fireLight = new THREE.PointLight('#ff8a35', 30, 17, 1.35); this.fireLight.position.set(0, 1.7, .2); g.add(this.fireLight);
    this.sparks = Array.from({ length: 16 }, () => { const s = glowSprite(this.warm, .09, 1); s.userData = { q: Math.random(), a: Math.random() * TAU, s: .5 + Math.random() }; g.add(s); return s; });
    this.fire = g; this.scene.add(g);
  }
  placeFire(portrait, roomy) { const [x, z, s] = portrait ? [-2.1, 3.5, .7] : [-4.5, 2.2, 1]; this.fire.position.set(x, Ground.y(x, z), z); this.fire.scale.setScalar(s); this.dressing.place(portrait, roomy); }

  lanterns() {
    const P = [{ geo: new THREE.CylinderGeometry(.035, .05, 1.5, 6), color: '#3b271f', at: [0, .75, 0] }, { geo: new THREE.BoxGeometry(.42, .05, .05), color: '#3b271f', at: [.16, 1.45, 0] },
      { geo: new THREE.ConeGeometry(.17, .12, 6), color: '#eef5ff', at: [.3, 1.35, 0] }, { geo: new THREE.BoxGeometry(.2, .03, .2), color: '#3b271f', at: [.3, 1.05, 0] }, { geo: new THREE.SphereGeometry(.07, 8, 6), color: '#eef5ff', at: [0, 1.52, 0] }];
    const geo = bake(P), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), core = new THREE.MeshBasicMaterial({ color: '#ffcf83', toneMapped: false });
    this.lamps = [[-6.9, -1], [-3.5, -6.4], [7.1, -5.4], [7.4, -1.2], [-9.6, -2.2]].map(([x, z], i) => {
      const g = new THREE.Group(); g.add(new THREE.Mesh(geo, mat)); const c = new THREE.Mesh(new THREE.BoxGeometry(.13, .2, .13), core); c.position.set(.3, 1.18, 0); g.add(c);
      const s = glowSprite(this.warm, 2.5, .7); s.position.set(.3, 1.18, .1); g.add(s);
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: this.warm, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); pool.rotation.x = -Math.PI / 2; pool.position.set(.3, .05, .1); g.add(pool);
      g.position.set(x, Ground.y(x, z), z); g.rotation.y = i * 1.3; this.scene.add(g); return { g, s, p: i * 2 };
    });
  }

  update(dt, t, cam) {
    this.skyMesh.material.uniforms.uT.value = t; this.skyMesh.position.copy(cam.position).setY(0);
    this.flameU.uT.value = t; this.flameU.uLean.value = damp(this.flameU.uLean.value, Air.wind * 1.5 + Math.sin(t * 1.7) * .08, 5, dt);
    this.flame.rotation.y = Math.atan2(cam.position.x - this.fire.position.x, cam.position.z - this.fire.position.z);
    const f = .86 + .1 * Math.sin(t * 11) + .08 * Math.sin(t * 17.3 + 1) + .05 * Math.sin(t * 31) - Air.gust * .22;
    this.fireLight.intensity = 27 * f; this.fireGlow.material.opacity = .52 * f; this.fireLight.position.x = Air.wind * .25;
    for (const s of this.sparks) { const u = s.userData; u.q += dt * .42 * u.s; if (u.q > 1) { u.q = 0; u.a = Math.random() * TAU; } const q = u.q; s.position.set(Math.sin(u.a + q * 3) * .22 * (1 + q) + Air.wind * q * q * 3.4, .6 + q * 2.4, Math.cos(u.a) * .2); s.material.opacity = (1 - q) * .95; }
    for (const l of this.lamps) { l.g.rotation.z = Air.wind * .05 * Math.sin(t * 6 + l.p); l.s.material.opacity = .64 + .07 * Math.sin(t * 2.3 + l.p); }
    for (const s of this.smoke) { const u = s.userData; u.q = (u.q + dt * .085) % 1; s.position.set(this.chimney.x + (.35 + Air.wind * 3) * u.q * u.q * 2.2 + Math.sin(u.q * 6 + t * .3) * .12, this.chimney.y + u.q * 3.1, this.chimney.z); s.scale.setScalar(.45 + u.q * 1.9); s.material.opacity = .24 * Math.sin(Math.PI * Math.min(1, u.q * 1.1)); }
    this.dressing.update(t); this.pond.update(t, f * this.fire.scale.x);
    const w = this.woods, mu = this.mountains.material.uniforms; w.uTime.value = t; w.uWind.value = Air.wind; w.uFire.value.copy(this.fire.position).setY(this.fire.position.y + 1.4); w.uFirePow.value = f * this.fire.scale.x;
    for (const u of [w, mu]) { u.uFlash.value = this.flash.intensity; u.uFlashC.value.copy(this.flash.color); }
    this.flash.intensity *= Math.exp(-dt * 3.2);
  }
}
