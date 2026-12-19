/* Hàm dùng chung */
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeInOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeBack = t => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

const DISPLAY_FONT = '"Yeseva One", Georgia, Cambria, serif';
const TEXT_FONT = '"Alegreya Sans", "Segoe UI", system-ui, sans-serif';

function hashName(str) {
  let h = 2166136261;
  for (const ch of str.normalize('NFC').toLowerCase()) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/* Đốm sáng mềm */
function glowTexture(rgb, core = .08, size = 128) {
  const c = makeCanvas(size, size), g = c.getContext('2d'), r = size / 2, gr = g.createRadialGradient(r, r, 0, r, r, r);
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(core, `rgba(${rgb},.8)`);
  gr.addColorStop(.35, `rgba(${rgb},.2)`); gr.addColorStop(.65, `rgba(${rgb},.05)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function glowSprite(tex, size, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity, fog: false, toneMapped: false }));
  s.scale.setScalar(size); return s;
}

/* Gộp nhiều khối thành một lưới có màu đỉnh, để cả cảnh chỉ tốn ít lượt vẽ */
function bake(parts) {
  const pos = [], nor = [], col = [], c = new THREE.Color(), v = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const { geo, color, at = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], tint } of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, N = g.attributes.normal;
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scale));
    nm.getNormalMatrix(m); c.set(color);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); const ny = v.y;
      v.fromBufferAttribute(P, i); const ly = v.y; v.applyMatrix4(m); pos.push(v.x, v.y, v.z);
      const k = tint ? tint(v, ny, ly) : c; col.push(k.r, k.g, k.b);
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}

/* Không khí chung: gió thổi theo trục x, cả cây, lửa, tuyết và thú đều đọc từ đây */
const Air = { gust: 0, dir: 1, drift: 0, next: 7, t: 0, len: 0, onGust: () => {},
  blow(len = 4.2) { this.len = len; this.t = 0; this.dir = Math.random() > .35 ? 1 : -1; this.onGust(len); },
  update(dt) {
    this.next -= dt;
    if (this.next < 0) { this.next = 11 + Math.random() * 9; this.blow(3.6 + Math.random() * 1.8); }
    let g = 0;
    if (this.len) { this.t += dt; if (this.t > this.len) this.len = 0; else g = smooth(0, .28, this.t / this.len) * (1 - smooth(.55, 1, this.t / this.len)) * (.86 + .14 * Math.sin(this.t * 7)); }
    this.gust = g; this.wind = this.dir * g;
    this.drift += dt * (.22 + this.dir * g * 7.5);
  }, wind: 0 };
