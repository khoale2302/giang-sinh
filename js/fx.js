/* Tuyết rơi, cơn gió tuyết thổi ngang, tuyết rụng khỏi cành, pháo hoa, trái tim và tên viết trên tuyết */

class Snowfall {
  constructor(scene, n) {
    const p = new Float32Array(n * 3), d = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { p[i * 3] = Math.random() * 30; p[i * 3 + 1] = Math.random() * 14; p[i * 3 + 2] = Math.random() * 26; d[i * 2] = Math.random(); d[i * 2 + 1] = Math.random(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aD', new THREE.BufferAttribute(d, 2));
    this.u = { uT: { value: 0 }, uX: { value: 0 }, uPx: { value: 1 }, uG: { value: 0 } };
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: `attribute vec2 aD; uniform float uT, uX, uPx, uG; varying float vA;
        void main(){ vec3 p = position; float sp = .55 + aD.x * .7; p.y = mod(p.y - uT * sp, 14.); p.x = mod(p.x + uX * (.7 + aD.y * .6) + sin(uT * .8 + aD.y * 40.) * .35, 30.) - 15.; p.z = mod(p.z + sin(uT * .5 + aD.x * 30.) * .3, 26.) - 15.;
          p.y += uG * sin(p.x * .8 + uT * 5.) * .3; vec4 mv = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = min(uPx * (.035 + aD.y * .055) / max(-mv.z, 1.2), uPx * .016); vA = (.45 + aD.x * .5) * smoothstep(26., 12., -mv.z); }`,
      fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(.94,.97,1., smoothstep(1., .15, d) * vA); }'
    })); this.m.frustumCulled = false; this.m.renderOrder = 6; scene.add(this.m);
  }
  update(t) { this.u.uT.value = t % 5000; this.u.uX.value = Air.drift; this.u.uG.value = Air.gust; }
}

/* Cơn gió: vệt tuyết bay ngang và màn bụi tuyết là là mặt đất */
class Blizzard {
  constructor(scene, n, soft) {
    const q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv; g.instanceCount = n;
    const a = new Float32Array(n * 4), b = new Float32Array(n); for (let i = 0; i < n; i++) { a.set([Math.random() * 34, Math.pow(Math.random(), 1.5) * 8 + .05, Math.random() * 19 - 9, .5 + Math.random()], i * 4); b[i] = Math.random(); }
    g.setAttribute('aP', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('aR', new THREE.InstancedBufferAttribute(b, 1)); this.u = { uX: { value: 0 }, uG: { value: 0 }, uD: { value: 1 }, uT: { value: 0 } };
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `attribute vec4 aP; attribute float aR; uniform float uX, uG, uD, uT; varying vec2 vU; varying float vA;
        void main(){ float x = mod(aP.x + uX * 2.6 * aP.w, 34.) - 17.; vec3 c = vec3(x, aP.y + sin(x * .55 + aR * 20. + uT * 1.2) * .4, aP.z); vec4 mv = viewMatrix * vec4(c, 1.);
          float l = (.5 + aR * 1.3) * uG, w = .013 + aR * .02; float s = cos(x * .55 + aR * 20. + uT * 1.2) * .2; mv.xy += vec2(position.x * l, position.x * l * s + position.y * w); gl_Position = projectionMatrix * mv; vU = uv; vA = uG * (.35 + aR * .6) * smoothstep(3., 6., -mv.z); }`,
      fragmentShader: 'varying vec2 vU; varying float vA; void main(){ float a = smoothstep(0., .5, vU.x) * smoothstep(1., .5, vU.x) * smoothstep(0., .5, vU.y) * smoothstep(1., .5, vU.y); gl_FragColor = vec4(.93,.97,1., a * vA); }'
    })); this.m.frustumCulled = false; this.m.renderOrder = 7; scene.add(this.m);
    this.mist = Array.from({ length: 13 }, (_, i) => { const s = glowSprite(soft, 1, 0); s.material.blending = THREE.NormalBlending; s.userData = { x: Math.random() * 30, y: .25 + Math.random() * 1.5, z: -7 + i * 1.02, w: 5 + Math.random() * 6, k: .7 + Math.random() * .7 }; s.renderOrder = 5; scene.add(s); return s; });
  }
  update(t) {
    this.u.uX.value = Air.drift; this.u.uG.value = Air.gust; this.u.uT.value = t % 5000; this.m.visible = Air.gust > .01;
    for (const s of this.mist) { const u = s.userData, x = ((u.x + Air.drift * u.k * 1.25) % 30 + 30) % 30 - 15; s.position.set(x, u.y, u.z); s.scale.set(u.w, u.w * .36, 1); s.material.opacity = Air.gust * .3 * smooth(15, 10, Math.abs(x)); s.visible = Air.gust > .01; }
  }
}

/* Tuyết rụng từ cành xuống khi cây bị chạm hoặc bị gió lay */
class Clumps {
  constructor(scene, n = 420) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3).fill(-99); this.v = new Float32Array(n * 3); this.s = new Float32Array(n); this.l = new Float32Array(n);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(this.s, 1)); this.g = g; this.u = { uPx: { value: 1 } };
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, vertexShader: 'attribute float aS; uniform float uPx; void main(){ vec4 mv = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = uPx * aS / -mv.z; }', fragmentShader: 'void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(.95,.98,1., smoothstep(1., .35, d) * .95); }' })); this.m.frustumCulled = false; this.m.renderOrder = 5; scene.add(this.m);
  }
  drop(at, n, spread = .5, dir = null) {
    for (let k = 0; k < n; k++) { const i = this.i = (this.i + 1) % this.n, j = i * 3, r = () => (Math.random() - .5) * 2; this.p[j] = at.x + r() * spread; this.p[j + 1] = at.y + r() * spread * .7; this.p[j + 2] = at.z + r() * spread; this.v[j] = r() * .7 + (dir ? -dir.x * .9 : 0); this.v[j + 1] = Math.random() * 1.1; this.v[j + 2] = r() * .7 + (dir ? -dir.z * .9 : 0); this.s[i] = .05 + Math.random() * Math.random() * .17; this.l[i] = 1; }
  }
  update(dt) {
    for (let i = 0; i < this.n; i++) { if (this.l[i] <= 0) continue; const j = i * 3; this.v[j + 1] -= 4.6 * dt; this.v[j] += Air.wind * 7 * dt; for (let a = 0; a < 3; a++) { this.v[j + a] *= 1 - dt * .9; this.p[j + a] += this.v[j + a] * dt; } if (this.p[j + 1] < .03) { this.p[j + 1] = .03; this.v[j] = this.v[j + 1] = this.v[j + 2] = 0; this.l[i] -= dt * 1.4; this.s[i] *= 1 - dt * 1.6; if (this.l[i] <= 0) this.p[j + 1] = -99; } }
    this.g.attributes.position.needsUpdate = this.g.attributes.aS.needsUpdate = true;
  }
}

/* Pháo hoa phía sau rừng. Quỹ đạo tính trong shader, mỗi đốm kéo theo vài bóng mờ làm đuôi. */
class Fireworks {
  constructor(scene, world) { this.scene = scene; this.world = world; this.list = []; this.embers = new Embers(scene); this.u = this.embers.u; this.mortars = [new Mortars(scene, world), new Mortars(scene, world)]; this.onburst = this.onlaunch = () => {}; }
  place(st) { const [l, r] = this.mortars; if (st) { l.place(-1.05, 3.8, .12, .46); r.place(1.3, 3.8, -.12, .46); } else { l.place(-3.15, 3.9, .2, .62); r.place(2.95, 3.35, -.2, .62); } }
  launch(x, y, z = -15, kind, rack, tube) {
    const [l, r] = this.mortars, from = (rack || (x < 0 ? l : r)).fire(new THREE.Vector3(), tube), t0 = 1.15 + Math.random() * .3, trail = glowSprite(this.world.warm, .7, 1); trail.position.copy(from); this.scene.add(trail);
    for (let i = 0; i < 34; i++) this.embers.emit(from.x, from.y, from.z, (Math.random() - .5) * 1.7, 1.5 + Math.random() * 4.2, (Math.random() - .5) * 1.7, .3 + Math.random() * .5, .06 + Math.random() * .08);
    this.list.push({ x, y, z, t: -t0, t0, kind, trail, from, drip: 0, px: from.x, py: from.y, pz: from.z }); this.onlaunch(t0);
  }
  burst(f) {
    const kind = f.kind || ['peony', 'willow', 'heart', 'flake', 'peony', 'ring'][Math.floor(Math.random() * 6)], pal = [['#ffc56b', '#fff0cf'], ['#ff6d63', '#ffd9b0'], ['#7fc8ff', '#f0f8ff'], ['#ff9db8', '#fff0e0'], ['#8ff0c4', '#f3fff8']][Math.floor(Math.random() * 5)];
    const dirs = []; const N = kind === 'willow' ? 90 : 130;
    if (kind === 'heart') for (let i = 0; i < 80; i++) { const q = i / 80 * TAU; dirs.push([16 * Math.sin(q) ** 3 / 16, (13 * Math.cos(q) - 5 * Math.cos(2 * q) - 2 * Math.cos(3 * q) - Math.cos(4 * q)) / 16, 0]); }
    else if (kind === 'ring') for (let i = 0; i < 90; i++) { const q = i / 90 * TAU; dirs.push([Math.cos(q), Math.sin(q) * .42, Math.sin(q) * .9]); }
    else if (kind === 'flake') for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + .2; for (let i = 1; i <= 10; i++) dirs.push([Math.cos(a) * i / 10, Math.sin(a) * i / 10, 0]); for (const at of [.5, .75]) for (const s of [-1, 1]) for (let i = 1; i <= 3; i++) dirs.push([Math.cos(a) * at + Math.cos(a + s * 1.05) * i * .085, Math.sin(a) * at + Math.sin(a + s * 1.05) * i * .085, 0]); }
    else for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996, k = .72 + Math.random() * .28; dirs.push([Math.cos(a) * r * k, y * k, Math.sin(a) * r * k]); }
    const L = 7, n = dirs.length * L, d = new Float32Array(n * 3), e = new Float32Array(n * 3), c0 = new THREE.Color(pal[0]), c1 = new THREE.Color(pal[1]), col = new Float32Array(n * 3);
    dirs.forEach((v, i) => { const c = Math.random() > .3 ? c0 : c1, w = Math.random(); for (let l = 0; l < L; l++) { const j = (i * L + l) * 3; d.set(v, j); e.set([l / L, w, 0], j); col.set([c.r, c.g, c.b], j); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(d, 3)); g.setAttribute('aE', new THREE.BufferAttribute(e, 3)); g.setAttribute('aC', new THREE.BufferAttribute(col, 3));
    const will = kind === 'willow' ? 1 : 0, u = { uT: { value: 0 }, uPx: this.u.uPx, uS: { value: 2.5 + Math.random() * .8 }, uW: { value: will }, uLife: { value: will ? 3 : 2.1 } };
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec3 aE, aC; uniform float uT, uPx, uS, uW, uLife; varying vec3 vC; void main(){ float t = max(uT - aE.x * (.16 + uW * .22), 0.); vec3 p = position * uS * (1. - exp(-2.5 * t)); p.y -= (.32 + uW * .5) * t * t; vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; float k = 1. - smoothstep(uLife * .5, uLife, uT); k *= 1. - aE.x * .85; k *= mix(1., .4 + .6 * abs(sin(uT * 22. + aE.y * 60.)), smoothstep(.5, 1., uT) * step(.55, aE.y)); vC = aC * k; gl_PointSize = uPx * (.17 - aE.x * .09) / -mv.z; }`,
      fragmentShader: 'varying vec3 vC; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4((vC * pow(max(1. - d, 0.), 1.6) + vC * smoothstep(.4, .1, d)) * 1.3, 1.); }' }));
    m.position.set(f.x, f.y, f.z); m.frustumCulled = false; m.renderOrder = 2; this.scene.add(m); f.m = m; f.u = u; f.life = u.uLife.value;
    this.world.flash.color.set(pal[0]); this.world.flash.groundColor.set(pal[0]); this.world.flash.intensity = Math.min(1.1, this.world.flash.intensity + .7); this.onburst();
  }
  update(dt) {
    this.embers.update(dt); for (const m of this.mortars) m.update(dt);
    this.list = this.list.filter(f => {
      f.t += dt;
      if (f.t < 0) {                                         // đạn rời miệng ống, vút lên chậm dần rồi mới nổ
        const q = 1 + f.t / f.t0, e = 1 - Math.pow(1 - q, 1.9), x = lerp(f.from.x, f.x, e) + Math.sin(q * 16) * .05, y = lerp(f.from.y, f.y, e), z = lerp(f.from.z, f.z, e);
        f.trail.position.set(x, y, z); f.trail.scale.setScalar(.75 - q * .15);
        for (f.drip += dt * 110; f.drip > 1; f.drip--) { const b = Math.random(), r = () => (Math.random() - .5) * .5; this.embers.emit(lerp(f.px, x, b), lerp(f.py, y, b), lerp(f.pz, z, b), r(), r() - .5, r(), .45 + Math.random() * .55, .10 + Math.random() * .09); }
        f.px = x; f.py = y; f.pz = z; return true;
      }
      if (!f.m) { f.trail && f.trail.removeFromParent(); this.burst(f); } f.u.uT.value = f.t;
      if (f.t > f.life) { f.m.removeFromParent(); f.m.geometry.dispose(); f.m.material.dispose(); return false; } return true;
    });
  }
}

class Hearts {
  constructor(scene) {
    const c = makeCanvas(64, 64), g = c.getContext('2d'); g.fillStyle = '#ff7d86'; g.beginPath(); g.moveTo(32, 55); g.bezierCurveTo(-6, 26, 12, 4, 32, 20); g.bezierCurveTo(52, 4, 70, 26, 32, 55); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    this.q = Array.from({ length: 26 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false })); s.visible = false; s.renderOrder = 8; scene.add(s); return { s, t: 9 }; }); this.i = 0;
  }
  puff(v, n = 6) { for (let k = 0; k < n; k++) { const h = this.q[this.i = (this.i + 1) % this.q.length]; h.t = -k * .07; h.x = v.x + (Math.random() - .5) * .5; h.y = v.y + .15; h.z = v.z + .2; h.a = Math.random() * TAU; h.k = .1 + Math.random() * .09; } }
  update(dt) { for (const h of this.q) { h.t += dt; const on = h.t > 0 && h.t < 1.5; h.s.visible = on; if (!on) continue; h.s.position.set(h.x + Math.sin(h.t * 3 + h.a) * .12 + Air.wind * h.t, h.y + h.t * .85, h.z); h.s.scale.setScalar(h.k * easeBack(Math.min(1, h.t * 4)) * 1.6); h.s.material.opacity = clamp((1.5 - h.t) * 2); } }
}

/* Tên viết lún trên tuyết, đổi theo từng phím gõ */
class SnowWriting {
  constructor(scene) {
    this.W = 1536; this.H = 400; this.a = makeCanvas(this.W, this.H); this.b = makeCanvas(this.W, this.H); this.w = 5.6; this.d = 2.1; this.z = 3.35; this.glow = 0; this.fade = 1;
    const mk = (c, o) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(this.w, this.d), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false, ...o })); m.rotation.x = -Math.PI / 2; m.position.set(0, .045, this.z); m.renderOrder = 2; scene.add(m); return m; };
    this.ma = mk(this.a, {}); this.mb = mk(this.b, { opacity: 0 }); this.mb.renderOrder = 3;
  }
  /* Màn hình dọc: chữ hẹp lại, cao hơn và nằm gần người xem */
  place(st) { this.kx = st ? .74 : 1; this.z = st ? 5.3 : 3.35; for (const m of [this.ma, this.mb]) { m.scale.set(this.kx, st ? 1.6 : 1, 1); m.position.z = this.z; } }
  write(name) {
    const empty = !name.trim(), text = empty ? 'Tên bạn' : name, ga = this.a.getContext('2d'), gb = this.b.getContext('2d'); let px = 250; ga.font = `400 ${px}px ${DISPLAY_FONT}`; const w0 = ga.measureText(text).width; px = Math.min(px, px * (this.W - 130) / w0); const y = this.H / 2 + px * .3, x = this.W / 2;
    for (const g of [ga, gb]) { g.clearRect(0, 0, this.W, this.H); g.font = `400 ${px}px ${DISPLAY_FONT}`; g.textAlign = 'center'; g.lineJoin = 'round'; }
    ga.globalAlpha = empty ? .38 : 1; ga.strokeStyle = 'rgba(248,252,255,.95)'; ga.lineWidth = px * .09; ga.strokeText(text, x, y + px * .022); ga.fillStyle = '#17386f'; ga.fillText(text, x, y - px * .012); ga.save(); ga.globalCompositeOperation = 'source-atop'; ga.fillStyle = 'rgba(86,134,200,.85)'; ga.fillText(text, x, y + px * .032); ga.restore(); ga.globalAlpha = 1;
    if (!empty) { gb.shadowColor = 'rgba(255,160,60,.9)'; gb.shadowBlur = px * .2; gb.fillStyle = '#ffbc62'; gb.fillText(text, x, y); gb.shadowBlur = 0; gb.fillStyle = '#ffe2a8'; gb.fillText(text, x, y); }
    this.ma.material.map.needsUpdate = this.mb.material.map.needsUpdate = true;
    const u = this.w / this.W * this.kx, total = ga.measureText(text).width; this.letters = []; let acc = '';                // vị trí từng chữ để chữ bay lên đúng chỗ
    for (const ch of Array.from(text.normalize('NFC'))) { const a = ga.measureText(acc).width; acc += ch; const b = ga.measureText(acc).width; if (ch.trim()) this.letters.push({ c: ch, x: ((a + b) / 2 - total / 2) * u, z: this.z, w: (b - a) * u }); }
  }
  update(dt) { this.ma.material.opacity = this.fade; this.mb.material.opacity = this.glow * this.fade; this.ma.visible = this.fade > .01; this.mb.visible = this.glow * this.fade > .01; }
}

/* Tia lửa phụt từ miệng ống và vệt sáng rơi lại sau quả pháo */
class Embers {
  constructor(scene, n = 900) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3).fill(-99); this.v = new Float32Array(n * 3); this.l = new Float32Array(n); this.k = new Float32Array(n); this.s = new Float32Array(n);
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('aL', new THREE.BufferAttribute(this.l, 1)); g.setAttribute('aS', new THREE.BufferAttribute(this.s, 1)); this.u = { uPx: { value: 1 } };
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float aL, aS; uniform float uPx; varying float vL; void main(){ vL = aL; vec4 mv = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = uPx * aS * (.35 + .65 * aL) / -mv.z; }',
      fragmentShader: 'varying float vL; void main(){ float d = length(gl_PointCoord - .5) * 2.; vec3 c = mix(vec3(1.,.28,.06), vec3(1.,.80,.42), vL); gl_FragColor = vec4((c * pow(max(1. - d, 0.), 1.8) + c * smoothstep(.35, .1, d)) * min(1., vL * 1.6), 1.); }' })); this.m.frustumCulled = false; this.m.renderOrder = 3; scene.add(this.m);
  }
  emit(x, y, z, vx, vy, vz, life, size) { const i = this.i = (this.i + 1) % this.n, j = i * 3; this.p[j] = x; this.p[j + 1] = y; this.p[j + 2] = z; this.v[j] = vx; this.v[j + 1] = vy; this.v[j + 2] = vz; this.l[i] = 1; this.k[i] = 1 / life; this.s[i] = size; }
  update(dt) {
    for (let i = 0; i < this.n; i++) { if (this.l[i] <= 0) continue; const j = i * 3; this.l[i] -= dt * this.k[i]; if (this.l[i] <= 0) { this.l[i] = 0; this.p[j + 1] = -99; continue; } this.v[j + 1] -= 3.4 * dt; this.v[j] += Air.wind * 5 * dt; for (let a = 0; a < 3; a++) { this.v[j + a] *= 1 - 1.6 * dt; this.p[j + a] += this.v[j + a] * dt; } }
    for (const k of ['position', 'aL', 'aS']) this.g.attributes[k].needsUpdate = true;
  }
}

/* Giàn ống pháo cắm trên tuyết: năm ống xoè nhẹ, lần lượt nhả đạn, giật lùi và bốc khói */
class Mortars {
  constructor(scene, world) {
    this.g = new THREE.Group(); this.tubes = []; this.n = 0; const P = Props, cols = [[P.RED, P.GOLD], [P.BLUE, P.SNOW], [P.GREEN, P.GOLD], [P.SNOW, P.RED], ['#8a4b9e', P.GOLD]];
    const wood = [[0, .1, .17], [0, .1, -.17], [0, .3, .17], [0, .3, -.17]].map(at => ({ geo: P.box(), color: '#7a4a2c', at, scale: [1.5, .1, .05] })); for (const x of [-.72, .72]) wood.push({ geo: P.box(), color: '#5d3620', at: [x, .2, 0], scale: [.07, .42, .42] }); wood.push({ geo: P.ball(), color: '#eaf2ff', at: [0, 0, 0], scale: [1, .09, .42] });
    this.g.add(P.mesh('rack', () => wood, .9));
    cols.forEach(([a, b], i) => {
      const t = P.mesh('tube' + i, () => [{ geo: P.rod(), color: a, at: [0, .42, 0], scale: [.115, .84, .115] }, ...[.16, .56, .82].map(y => ({ geo: P.rod(), color: b, at: [0, y, 0], scale: [.122, .07, .122] })), { geo: P.rod(), color: '#171013', at: [0, .857, 0], scale: [.095, .006, .095] }], .5), x = (i - 2) * .275;
      t.position.set(x, .02, 0); t.rotation.z = -(i - 2) * .075; this.g.add(t); this.tubes.push({ t, kick: 0 });
    });
    this.flash = glowSprite(world.warm, 2.6, 0); this.flash.position.y = 1; this.g.add(this.flash);
    this.smoke = Array.from({ length: 5 }, () => { const s = glowSprite(world.soft, 1, 0); s.material.blending = THREE.NormalBlending; s.renderOrder = 4; s.userData.q = 1; scene.add(s); return s; }); this.si = 0;
    this.ray = new THREE.Ray(); this.inv = new THREE.Matrix4(); this.box = new THREE.Box3(new THREE.Vector3(-1, -.15, -.4), new THREE.Vector3(1, 1.15, .4)); this.core = new THREE.Box3(new THREE.Vector3(-.78, 0, -.22), new THREE.Vector3(.78, .88, .22));
    this.sh = world.shadow(2.5); scene.add(this.sh); scene.add(this.g);
  }
  place(x, z, ry, s) { const y = Ground.y(x, z); this.g.position.set(x, y, z); this.g.rotation.y = ry; this.g.scale.setScalar(s); this.sh.position.set(x, y + .03, z); this.sh.scale.setScalar(s); this.g.updateMatrixWorld(true); }
  /* Tia chạm có trúng giàn không: trả về khoảng cách và ống gần ngón tay nhất (vùng chạm rộng hơn hình một chút) */
  hit(ray, tight) {
    const q = this.ray.copy(ray).applyMatrix4(this.inv.copy(this.g.matrixWorld).invert()), p = q.intersectBox(tight ? this.core : this.box, new THREE.Vector3()); if (!p) return null;
    const c = q.at(Math.max(0, -q.origin.z / q.direction.z), new THREE.Vector3()), tube = clamp(Math.round(c.x / .31) + 2, 0, 4); return { rack: this, tube, z: p.applyMatrix4(this.g.matrixWorld).distanceTo(ray.origin) };
  }
  fire(v, tube) { const o = this.tubes[this.n = tube === undefined ? (this.n + 2) % this.tubes.length : tube]; o.kick = 1; this.g.updateMatrixWorld(true); o.t.localToWorld(v.set(0, .9, 0)); this.flash.material.opacity = 1; this.flash.position.x = o.t.position.x; const s = this.smoke[this.si = (this.si + 1) % this.smoke.length]; s.userData = { q: 0, x: v.x, y: v.y, z: v.z }; return v; }
  update(dt) {
    for (const o of this.tubes) { o.kick = Math.max(0, o.kick - dt * 4); o.t.position.y = .02 - .16 * o.kick * o.kick; } this.flash.material.opacity *= Math.exp(-dt * 8);
    for (const s of this.smoke) { const u = s.userData; if (u.q >= 1) { s.visible = false; continue; } u.q += dt * .55; s.visible = true; s.position.set(u.x + Air.wind * u.q * 2.5 + u.q * .15, u.y + .1 + u.q * .8, u.z); s.scale.setScalar(.4 + u.q * 1.3); s.material.opacity = .4 * Math.max(0, 1 - u.q); }
  }
}
