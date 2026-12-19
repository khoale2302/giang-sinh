/* Phông nền xa: dãy núi tuyết và rừng thông lá kim */

/* Một nhành thông nhìn từ trên xuống. Kênh đỏ: sắc lá, kênh xanh lá: nơi tuyết đọng. Dùng chung cho cây chính và rừng. */
function frondTexture() {
  if (frondTexture.t) return frondTexture.t;
  const W = 512, H = 256, c = makeCanvas(W, H), g = c.getContext('2d'), r = seeded(17); g.lineCap = 'round';
  const needle = (x, y, a, l, w) => { const v = Math.floor(90 + r() * 165); g.strokeStyle = `rgb(${v},0,0)`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); };
  const twig = (x0, y0, a, len) => { for (let d = 0; d < len; d += 2.6) { const x = x0 + Math.cos(a) * d, y = y0 + Math.sin(a) * d, l = 15 * (1 - d / len * .55); for (const s of [-1, 1]) needle(x, y, a + s * (.75 + r() * .4), l * (.8 + r() * .5), 2.1); } };
  for (let x = 14; x < W - 40; x += 25) for (const s of [-1, 1]) twig(x + r() * 8, H / 2, s * (.72 + r() * .2), (1 - x / W) * 112 + 34);
  twig(0, H / 2, 0, W - 22);
  g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 150; i++) { const x = r() * W * .97, y = H / 2 + (r() - .5) * (1 - x / W) * 190, R = 8 + r() * 17, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(0,255,0,.62)'); q.addColorStop(1, 'rgba(0,255,0,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return frondTexture.t = t;
}

/* ---------- núi ---------- */
function buildMountains(light) {
  const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const noise = (x, y) => { const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(hash(a, b), hash(a + 1, b), u), lerp(hash(a, b + 1), hash(a + 1, b + 1), u), v); };
  const ridged = (x, y) => { let s = 0, a = .5, w = 1; for (let i = 0; i < 5; i++) { let n = 1 - Math.abs(noise(x, y) * 2 - 1); n *= n * w; w = clamp(n * 1.8); s += n * a; a *= .5; const q = x * 1.7 - y * 1.1; y = x * 1.1 + y * 1.7 + 5.2; x = q + 3.1; } return s; };
  /* [x, z, cao, bề ngang]: chừa khoảng thấp bên phải cây cho mặt trăng */
  const peaks = [[-13, -72, 21, 20], [-34, -80, 18, 22], [-54, -76, 19, 22], [-25, -62, 10, 14], [8, -84, 12, 20], [34, -78, 5, 17], [66, -76, 15, 22], [48, -62, 8, 14], [-44, -60, 9, 14], [86, -76, 19, 26], [-84, -76, 18, 26]];
  const height = (x, z) => {
    const wx = x + (noise(x * .09, z * .09 + 8) - .5) * 9, wz = z + (noise(x * .09 + 20, z * .09) - .5) * 9, R = ridged(wx * .085 + 4, wz * .085);
    let h = 0; for (const [px, pz, H, w] of peaks) { const d = Math.hypot(wx - px, (wz - pz) * 1.15) / w; if (d < 1) h = Math.max(h, H * Math.pow(1 - d, 1.25) * (.60 + .95 * R)); }
    return h + (R * 4.2 + ridged(x * .21, z * .21) * 1.9) * smooth(-48, -60, z) - 1.2;
  };
  const g = new THREE.PlaneGeometry(220, 50, light ? 240 : 380, light ? 56 : 90); g.rotateX(-Math.PI / 2); g.translate(0, 0, -71);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uFlash: { value: 0 }, uFlashC: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 vP, vN; void main(){ vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vP, vN; uniform float uFlash; uniform vec3 uFlashC; ${NOISE}
      void main(){
        vec2 q = vec2(vP.x + vP.z * .3, vP.z * .9 - vP.y * .55);
        float n1 = fbm(q * .55), n2 = fbm(q * 1.9 + 9.); vec3 n = normalize(normalize(vN) + vec3(n1 - .47, 0., n2 - .47) * .75);
        float snow = smoothstep(.31, .54, n.y + (n2 - .47) * .55 + smoothstep(3., 20., vP.y) * .10);      // đá lộ ra ở vách dốc
        float moon = max(dot(n, normalize(vec3(.72, .52, .46))), 0.), west = max(dot(n, normalize(vec3(-.8, .25, .5))), 0.);
        vec3 L = vec3(.085, .145, .26) * (.5 + .5 * n.y) + vec3(.42, .60, .86) * pow(moon, 1.35) * .78 + vec3(.80, .36, .20) * west * .09;
        vec3 col = mix(vec3(.060, .085, .135) * (.7 + n1 * .7), vec3(.46, .56, .70), snow) * L;
        col += uFlashC * uFlash * .05 * snow;
        float haze = exp(-max(vP.y, 0.) * .13) * .84 + .16; col = mix(col, vec3(.050, .128, .232), clamp(haze, 0., .96));   // sương dày dần xuống chân núi
        gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
      }`
  })); m.renderOrder = 5; return m;
}

/* ---------- rừng ---------- */
function firGeometry(seed, whorls, per, segs) {
  const r = seeded(seed), pos = [], nor = [], uv = [], dat = [], idx = [], H = 4.3;
  const vert = (x, y, z, n, u, v, s, k) => { const l = Math.hypot(...n); pos.push(x, y, z); nor.push(n[0] / l, n[1] / l, n[2] / l); uv.push(u, v); dat.push(s, k); };
  /* thân cây: dat.y = 1 để shader tô màu vỏ */
  for (let i = 0; i <= 6; i++) { const a = i / 6 * TAU, s = Math.sin(a), c = Math.cos(a); vert(s * .1, -.15, c * .1, [s, .1, c], 0, 0, 1, 1); vert(s * .012, H * .97, c * .012, [s, .1, c], 0, 0, .3, 1); if (i < 6) { const b = i * 2; idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } }
  for (let k = 0; k < whorls; k++) {
    const q = k / (whorls - 1), y0 = .5 + Math.pow(q, .93) * (H - .62), R = 1.24 * Math.pow(1 - q, .82) + .1, n = Math.max(3, Math.round(lerp(per, 3.4, q))), off = k * 2.4 + r() * .6;
    for (let i = 0; i < n; i++) {
      const a = off + (i + (r() - .5) * .7) / n * TAU, L = R * (.74 + r() * .42), y = y0 + (r() - .5) * .16, droop = lerp(.62, -.75, Math.pow(q, 1.5)) + (r() - .5) * .16, wid = L * .40 + .075, sn = Math.sin(a), cs = Math.cos(a), b = pos.length / 3;
      for (let j = 0; j <= segs; j++) {                    // mỗi cành là một mái cong: sống giữa cao, hai mép rủ
        const s = j / segs, rr = L * s, yy = y + (-droop * s + .20 * s * s) * L;
        for (const e of [-1, 0, 1]) vert(sn * rr + cs * e * wid, yy - Math.abs(e) * wid * .52, cs * rr - sn * e * wid, [sn * .75 + cs * e * .55, .75, cs * .75 - sn * e * .55], s, e * .5 + .5, s, 0);
        if (j < segs) { const v = b + j * 3; idx.push(v, v + 3, v + 1, v + 1, v + 3, v + 4, v + 1, v + 4, v + 2, v + 2, v + 4, v + 5); }
      }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aD', new THREE.Float32BufferAttribute(dat, 2)); g.setIndex(idx); return g;
}

function buildForest(scene, light) {
  const r0 = seeded(31), spots = [[-15.2, -5.2, 1.05], [-18.4, -7.4, 1.2], [-16.6, -9.6, 1.1], [-21.5, -5.4, 1.15], [-13.4, -3.4, .72], [16.5, -6, 1.1], [20, -7.5, 1.2]];      // vài cây che hai mép trên màn hình rộng
  const free = (x, z) => Math.hypot(x, z) > 7.6 && !(z > 1 && Math.abs(x) < 8) && Math.hypot(x + 7.9, z + 7) > 3.6 && !(Math.abs(z + 8) < 1.6 && Math.abs(x) < 10) && z < 4 && Math.hypot(x + 9.6, z + 2.2) > 2;
  let guard = 0;
  while (spots.length < (light ? 110 : 190) && guard++ < 5000) {
    const z = r0() < .12 ? -9 + r0() * 8 : -11.5 - Math.pow(r0(), 1.2) * 25, x = (r0() * 2 - 1) * (11 + -z * .75);
    if (free(x, z) && spots.every(s => Math.hypot(s[0] - x, s[1] - z) > 1.15)) spots.push([x, z, (z > -11 ? .6 : .72) + r0() * .62]);
  }
  const U = { uMap: { value: frondTexture() }, uTime: { value: 0 }, uWind: { value: 0 }, uFire: { value: new THREE.Vector3() }, uHome: { value: new THREE.Vector3(-6.6, 1.6, -4.6) }, uFirePow: { value: 1 }, uFlash: { value: 0 }, uFlashC: { value: new THREE.Color() }, uFogC: { value: FOG }, uFogD: { value: FOG_DENSITY } };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, side: THREE.DoubleSide,
    vertexShader: `attribute vec2 aD; attribute vec4 aVar; uniform float uTime, uWind; varying vec3 vN, vW; varying vec2 vU, vD; varying vec4 vV; varying float vF;
      void main(){ vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); float h = position.y * .23;
        w.x += (uWind * (.34 + .10 * sin(uTime * 5. + aVar.y * 9.)) + sin(uTime * .8 + aVar.y * 20.) * .018) * h * h * 1.6; w.y += sin(uTime * 1.3 + position.x * 3. + aVar.y * 30.) * .012 * aD.x * (1. - aD.y) + uWind * sin(uTime * 9. + position.z * 5.) * .02 * aD.x;
        vN = normalize(mat3(instanceMatrix) * normal); vW = w.xyz; vU = uv; vD = aD; vV = aVar; vec4 mv = viewMatrix * w; vF = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D uMap; uniform vec3 uFire, uHome, uFogC, uFlashC; uniform float uFirePow, uFogD, uFlash; varying vec3 vN, vW; varying vec2 vU, vD; varying vec4 vV; varying float vF;
      void main(){ vec4 t = texture2D(uMap, vU); vec3 n = normalize(vN); vec3 c; float ao = 1.;
        if (vD.y > .5) c = vec3(.060, .034, .024);
        else { if (t.a < mix(.40, .17, smoothstep(12., 34., vF))) discard; ao = mix(.22, 1., vD.x * vD.x);
          c = mix(vec3(.010,.045,.046), vec3(.030,.112,.092), t.r) * (.6 + .8 * vD.x) * mix(vec3(1.), vec3(1.25,1.05,.72), vV.z);
          float s = smoothstep(.30, .72, t.g * (.45 + .75 * max(n.y, 0.)) * (.35 + .85 * vD.x) * (.75 + .6 * vV.x)); c = mix(c, vec3(.70,.81,.98), s * .86); }
        vec3 L = vec3(.15,.24,.40) * (.5 + .5 * n.y) * ao + vec3(.44,.64,1.) * max(dot(n, normalize(vec3(.55,.75,.36))), 0.) * .72 * ao;
        vec3 f = uFire - vW; float d2 = dot(f, f); L += vec3(1.,.46,.15) * (max(dot(n, f / sqrt(d2)), 0.) * .8 + .2) * uFirePow * 11. / (4. + d2) * ao;
        f = uHome - vW; d2 = dot(f, f); L += vec3(1.,.55,.20) * (max(dot(n, f / sqrt(d2)), 0.) * .7 + .3) * 2.2 / (2. + d2) * ao; L += uFlashC * uFlash * .35 * ao;
        c *= L * 1.5; c = mix(uFogC, c, exp(-pow(vF * uFogD, 2.)));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  /* hai dáng cây kỹ cho hàng gần, một dáng nhẹ cho hàng xa */
  const groups = [[firGeometry(5, light ? 13 : 17, light ? 8 : 10, 2), []], [firGeometry(12, light ? 12 : 15, light ? 9 : 11, 2), []], [firGeometry(23, light ? 9 : 12, 7, 1), []]];
  spots.forEach((s, i) => groups[s[1] < (light ? -15 : -21) ? 2 : i % 2][1].push(s));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const [geo, list] of groups) {
    const mesh = new THREE.InstancedMesh(geo, mat, list.length), v = new Float32Array(list.length * 4);
    list.sort((a, b) => b[1] - a[1]).forEach(([x, z, s], i) => { const fat = .82 + r0() * .34; mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, Ground.y(x, z) - .08, z), q.setFromEuler(e.set((r0() - .5) * .07, r0() * TAU, (r0() - .5) * .07)), new THREE.Vector3(s * fat, s * (1 + r0() * .32), s * fat))); v.set([r0(), r0(), r0() * r0(), 0], i * 4); });
    geo.setAttribute('aVar', new THREE.InstancedBufferAttribute(v, 4)); mesh.frustumCulled = false; scene.add(mesh);
  }
  return U;
}
