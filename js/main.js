/* Câu chuyện: viết tên lên tuyết -> chữ chạy lên thành cây -> dải đèn sáng dần -> sao đậu xuống -> pháo hoa và lời chúc */
(() => {
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STACKED = matchMedia('(max-aspect-ratio: 1/1), (max-width: 900px) and (min-height: 521px)');
  const light = Math.min(innerWidth, innerHeight) < 620;    // điện thoại: ít hạt và ít chữ hơn
  /* Điện thoại cầm dọc: xếp cảnh gọn vào khung và cho vuốt ngang để ngắm hai bên. Máy tính không dùng phần này */
  const PHONE = light && /Mobi/i.test(navigator.userAgent), upright = () => PHONE && STACKED.matches; document.documentElement.classList.toggle('phone', PHONE);
  const look = { x: 0, goal: 0, stops: [-8.2, -4.4, 0, 5.8] };

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: $('scene'), antialias: true, powerPreference: 'high-performance' }); }
  catch { $('fallback').textContent = window.THREE ? 'Trình duyệt này chưa bật đồ hoạ 3D. Bạn thử mở bằng Chrome, Edge hoặc Safari bản mới nhé.' : 'Chưa tải được phần 3D. Bạn kiểm tra mạng rồi tải lại trang nhé.'; $('fallback').hidden = false; $('intro').hidden = true; return; }
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.22;

  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(FOG, FOG_DENSITY); scene.background = new THREE.Color('#0a1a35');
  const cam = new THREE.PerspectiveCamera(35, 1, .1, 200);

  /* Phản chiếu cho quả châu: một căn phòng ảo có trời xanh, lửa cam và vài bóng đèn */
  { const s = new THREE.Scene(), add = (c, p, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(k, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c) })); m.position.set(...p); s.add(m); };
    s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 16, 12), new THREE.MeshBasicMaterial({ color: '#16335c', side: THREE.BackSide }))); add([1.1, 1.3, 1.7], [0, -19, 0], 11); add([9, 3.6, 1], [12, -2, 8], 2.4); add([5, 6, 8], [6, 14, 5], 2.2); for (let i = 0; i < 12; i++) add([8, 5, 2.4], [Math.sin(i * 2.4) * 11, i - 6, Math.cos(i * 2.4) * 11], .42);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(s, .02).texture; pm.dispose(); }

  const world = new World(scene, light), snow = new Snowfall(scene, calm ? 260 : light ? 700 : 1500), storm = new Blizzard(scene, light ? 150 : 300, world.soft), clumps = new Clumps(scene), fw = new Fireworks(scene, world), hearts = new Hearts(scene), santa = new SantaRide(scene, light), gifts = new Surprises(scene, world, fw.embers, hearts, $('giftNote')), writing = new SnowWriting(scene), prints = new Footprints(scene);
  const treeShadow = world.shadow(7.4); treeShadow.position.set(-.25, .02, -.2); treeShadow.material.opacity = 0; scene.add(treeShadow);
  fw.onlaunch = t => MusicBox.launch(t);
  fw.onburst = () => MusicBox.boom(.35 + Math.random() * .3);
  santa.onstart = sec => MusicBox.bells(sec);
  gifts.onshake = () => MusicBox.shake(); gifts.onopen = () => MusicBox.unwrap();
  Air.onGust = len => MusicBox.wind(len);

  /* ---------- các con vật ---------- */
  const Z = Zoo.make, orbit = (r, a, speed, lane, dir = 1, print = .24) => ({ type: 'orbit', r, a, speed, lane, dir, sx: 1, print, scale: 1.18 });
  const roam = (x, z0, z1, speed, scale, print) => ({ type: 'roam', x, z: lerp(z0, z1, .5), z0, z1, tx: -x, tz: lerp(z0, z1, .6), speed, scale, print });
  const walkers = [
    [Z.fox(), orbit(3.05, .5, .62, 0)], [Z.bunny(), orbit(3.05, 2.3, .6, 0)], [Z.penguin(), orbit(3.05, 4.3, .42, 0)],
    [Z.bear(), orbit(3.95, 5.5, .46, 1, -1, .3)], [Z.bunny('#cbb39d'), orbit(3.95, 1.2, .66, 1, -1)],
    [Z.deer(true), roam(-6, -5.2, -7.6, .62, 1.1, .4)], [Z.deer(false), roam(8, -6.2, -8.4, .55, 1.15, .4)], [Z.deer(false, .62), roam(6.4, -5.6, -8, .6, 1.1, .3)], [Z.fox(), roam(-9, -5.1, -6.8, .95, 1.1, .3)], [Z.bunny(), roam(3, -5, -6.2, .8, 1.15, .28)],
    [Z.bird(), { type: 'fly', r: 3.6, y: 4.2, a: 0, speed: 1.9, dir: 1, sx: 1, scale: 1.3 }], [Z.bird('#4a90cf', '#244f86'), { type: 'fly', r: 4.4, y: 5.3, a: 2.6, speed: 2.1, dir: -1, sx: 1, scale: 1.2 }]
  ].map(([b, p]) => new Walker(scene, world, b, p));
  const cub = new Walker(scene, world, Z.bear(), { type: 'sit', x: 0, z: 0, face: 0, speed: 0, scale: .86 }); walkers.push(cub);
  { const stick = Zoo.node(cub.g, [.2, .42, .34]); stick.rotation.x = 1.15; Zoo.put(stick, Zoo.cyl, '#6b452c', [0, .34, 0], [.014, .72, .014]); Zoo.put(stick, Zoo.sphere, '#fff4e6', [0, .74, 0], [.055, .07, .055]); }
  walkers.forEach(w => Zoo.fuse(w.g));

  /* ---------- khung hình ---------- */
  let W = 0, H = 0, quality = light ? 1.75 : 2, slow = 0, pace = .016, tree = null, state = 'intro', clock = 0, now = 0, showAt = 0, nextShot = 0, plan = null;
  const shot = { d: 13, h: 3.2, ly: 2, az: 0, cx: .5, cy: .5 }; let snapped = false;
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };

  function resize() {
    W = innerWidth; H = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, quality)); renderer.setSize(W, H, false); cam.aspect = W / H; frameFx(H * renderer.getPixelRatio());
    arrange(STACKED.matches); snapped = false;
  }
  /* Xếp lửa trại, người tuyết, giàn pháo, gấu nướng kẹo theo bố cục dọc hoặc ngang */
  function arrange(st, roomy) {
    world.placeFire(st, roomy); fw.place(st); writing.place(st);
    const snug = st && PHONE; if (snug) {                      // kéo lửa trại, người tuyết, giàn pháo vào trong mép màn hình dọc
      const d = world.dressing, y = Ground.y(2.08, 3.7); world.fire.position.set(-1.9, Ground.y(-1.9, 3.5), 3.5); d.snowman.position.set(2.08, y - .03, 3.7); d.snowman.scale.setScalar(.62); d.snowShade.position.set(2.08, y + .03, 3.7); fw.mortars[0].place(-.92, 3.95, .12, .42); fw.mortars[1].place(1.05, 3.95, -.12, .42);
    }
    const f = world.fire.position, k = world.fire.scale.x, a = snug ? -2.65 : st ? -2.3 : -2.0; cub.path.x = f.x + Math.sin(a) * 1.35 * k; cub.path.z = f.z + Math.cos(a) * 1.35 * k * .7; cub.path.face = Math.atan2(f.x - cub.path.x, f.z - cub.path.z); cub.hold.scale.setScalar(st ? .7 : .86);
    cub.pos.set(cub.path.x, Ground.y(cub.path.x, cub.path.z), cub.path.z); cub.heading = cub.path.face; cub.hold.position.copy(cub.pos); cub.hold.rotation.y = cub.heading;
    for (const w of walkers) { if (w.path.sx) w.path.sx = snug ? .76 : st ? .84 : 1; }
  }
  function frameFx(px) { const k = px / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))); santa.u.uPx.value = snow.u.uPx.value = clumps.u.uPx.value = fw.u.uPx.value = k; if (tree) tree.U.uPx.value = k; return k; }

  /* Chọn khoảng cách máy quay để cây (cao ~7,9 đơn vị kể cả lề) vừa khít vùng trống của giao diện */
  function target() {
    const st = STACKED.matches, tan = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), fitW = (upright() ? 6.6 : 5.5) / (tan * W / H);
    if (state === 'intro' || state === 'loading') return st ? { d: Math.max(13, 5.4 / (tan * W / H) + 3.3), h: 5.6, ly: 1.5, cx: .5, cy: .60 } : { d: 12.6, h: 3.7, ly: 1.9, cx: .5, cy: .56 };
    let top = H * .02, bottom = H * .97, cx = .5;
    if (state === 'done') { if (st) { top = $('greeting').offsetTop + $('greeting').offsetHeight + 4; bottom = $('actions').offsetTop - 4; } else cx = .665; }
    else if (st) { top = H * .1; bottom = H * .9; }
    const d = Math.max(8.7 * H / ((bottom - top) * tan), st ? fitW : 0); return { d, h: 2.6, ly: 3.53, cx, cy: (top + bottom) / 2 / H };
  }
  /* Trăng dời chỗ theo bố cục: không đè lên tiêu đề, không khuất sau cây */
  const moon = world.skyMesh.material.uniforms, sky = { x: .33, y: .17 };
  function placeMoon(k, dt) {
    const st = STACKED.matches, first = state === 'intro' || state === 'loading', g = st ? (first ? { x: .094, y: .186 } : { x: .098, y: .165 }) : first ? { x: .37, y: .142 } : { x: .262, y: .236 };
    sky.x = damp(sky.x, g.x, k, dt); sky.y = damp(sky.y, g.y, k, dt); moon.uMoon.value.set(sky.x, sky.y, -1); moon.uMoonR.value = st ? (first ? .031 : .037) : .052;
  }
  let swipe = null;
  function turn(x) { look.goal = clamp(x, look.stops[0], look.stops[3]); $('lookLeft').disabled = look.goal < look.stops[0] + .6; $('lookRight').disabled = look.goal > look.stops[3] - .6; }
  function aimCamera(dt, t) {
    const g = target(), k = snapped ? (state === 'draw' ? .75 : 1.5) : 99; placeMoon(k, dt); if (!snapped && PHONE) Object.assign(shot, g); snapped = true; for (const i in g) shot[i] = damp(shot[i], g[i], k, dt);
    look.x = upright() ? damp(look.x, look.goal, swipe && swipe.moved ? 18 : 4, dt) : 0;
    mouse.sx = damp(mouse.sx, mouse.x, 2.5, dt); mouse.sy = damp(mouse.sy, mouse.y, 2.5, dt); const az = calm ? 0 : mouse.sx * .07 + Math.sin(t * .13) * .035, sh = Air.gust * .02;
    cam.position.set(look.x + Math.sin(az) * shot.d + Math.sin(t * 17) * sh, shot.h - mouse.sy * .35 + Math.sin(t * 13) * sh, Math.cos(az) * shot.d); cam.lookAt(look.x, shot.ly, 0); cam.setViewOffset(W, H, W * (.5 - shot.cx), H * (.5 - shot.cy), W, H); cam.updateMatrixWorld();
  }

  /* ---------- tiến trình ---------- */
  function progress() {
    if (!tree) return null; if (state === 'done') return { time: 99, bulb: 1.2, balls: 1, star: 1 };
    return { time: clock - plan.go, bulb: clamp((clock - plan.lights) / plan.lightT) * 1.2, balls: clamp((clock - plan.balls) / plan.ballT), star: clamp((clock - plan.star) / plan.starT) };
  }
  function finale() {
    state = 'done'; document.body.dataset.state = 'done'; santa.next = 5; showAt = clock; MusicBox.chime(); $('result').hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => $('result').classList.add('show')));
    walkers.forEach((w, i) => { if (w.path.type !== 'fly') setTimeout(() => { w.gaze = 'tree'; w.joy = 2.2; w.jump(2.3); }, i * 110); });
    tree.sway.vx += .5; clumps.drop(new THREE.Vector3(0, 5, 0), 50, 1.2); if (calm) { nextShot = Infinity; return; }
    ['peony', 'heart', 'willow', 'flake', 'peony', 'ring', 'heart', 'willow', 'peony'].forEach((k, i) => setTimeout(() => state === 'done' && !document.hidden && shoot(k), 150 + i * 520)); nextShot = clock + 6.5; Air.next = Math.max(Air.next, 8);
  }
  const half = z => (shot.d - z) * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
  function shoot(kind, sx, sy, at) {                            // sx, sy: vị trí trên màn hình 0..1
    const z = -15, st = STACKED.matches; if (sx === undefined) { sx = st ? .1 + Math.random() * .8 : .48 + Math.random() * .48; sy = st ? .31 + Math.random() * .14 : .1 + Math.random() * .24; }   // tránh đè lên lời chúc
    ray.setFromCamera({ x: sx * 2 - 1, y: 1 - sy * 2 }, cam); const p = ray.ray.origin.clone().addScaledVector(ray.ray.direction, (z - ray.ray.origin.z) / ray.ray.direction.z); fw.launch(p.x, Math.max(4.5, p.y), z, kind, at && at.rack, at && at.tube);
  }

  /* Chạm vào giàn pháo: ống dưới ngón tay bắn lên khoảng trời cùng phía, né phần chữ */
  function ignite(h) {
    if (fw.list.length > 14) return;
    const st = STACKED.matches, right = h.rack === fw.mortars[1], R = (a, b) => lerp(a, b, Math.random());
    const [l, r, t, b] = state === 'done' ? (st ? [[.08, .3], [.7, .92], .31, .45] : [[.46, .58], [.78, .96], .09, .34]) : state === 'draw' ? [[.08, .3], [.7, .92], .12, .36] : st ? [[.1, .3], [.7, .9], .05, .2] : [[.06, .28], [.7, .86], .06, .18];
    shoot(undefined, R(...(right ? r : l)), R(t, b), h);
  }
  const rackHit = tight => fw.mortars.map(m => m.hit(ray.ray, tight)).filter(Boolean).sort((a, b) => a.z - b.z)[0];

  /* Một chuyến xe mới: đổi chiều, đổi độ cao, khi thì lướt ngang mặt trăng */
  let flip = Math.random() > .5, route = -1;
  function ride() {
    const st = STACKED.matches, z = -32, at = (sx, sy) => { ray.setFromCamera({ x: sx * 2 - 1, y: 1 - sy * 2 }, cam); return ray.ray.origin.clone().addScaledVector(ray.ray.direction, (z - ray.ray.origin.z) / ray.ray.direction.z); };
    const R = (a, b) => lerp(a, b, Math.random()), m = moon.uMoon.value.clone().normalize().multiplyScalar(100).add(cam.position).project(cam), mx = (m.x + 1) / 2, my = (1 - m.y) / 2 + R(0, .06);
    let routes;                                             // toạ độ màn hình 0..1, né phần chữ
    if (state === 'intro') routes = st ? [[[-.8, R(.10, .2)], [.3, R(.076, .088)], [mx, my], [1.8, R(0, .12)]]] : [[[-.5, R(.1, .3)], [.17, R(.12, .24)], [.5, R(.09, .105)], [mx, my], [1.5, R(-.05, .2)]], [[-.5, R(0, .1)], [.2, R(.08, .12)], [.5, R(.085, .1)], [.8, R(.1, .2)], [1.5, R(.1, .3)]]];
    else if (st) { const a = ($('greeting').offsetTop + $('greeting').offsetHeight) / H + .06; routes = [[[-.8, a + R(0, .1)], [.25, a + R(.02, .06)], [.75, a + R(0, .05)], [1.8, a - R(0, .1)]], [[-.8, a + R(.1, .2)], [.25, a + R(.08, .13)], [.8, a + R(0, .04)], [1.8, a - .1]]]; }
    else routes = [
      [[-.5, R(.05, .1)], [.24, R(.088, .096)], [.56, R(.09, .14)], [mx, my], [1.5, R(.2, .4)]],          // lướt trên lời chúc rồi sà ngang trăng
      [[-.5, R(.56, .66)], [.24, R(.55, .58)], [.56, R(.34, .44)], [mx, my], [1.5, R(-.1, .1)]],          // trồi lên từ rừng, vút qua trăng
      [[.36, -.28], [.56, R(.10, .18)], [.78, R(.26, .34)], [1.02, R(.2, .36)], [1.6, R(0, .3)]],         // lao xuống từ đỉnh trời
      [[-.5, R(0, .1)], [.24, R(.085, .095)], [.6, R(.08, .12)], [1, R(.05, .13)], [1.5, R(-.1, .15)]]    // bay cao suốt chân trời
    ];
    const c = routes.length; route = c < 2 ? 0 : (route + 1 + Math.floor(Math.random() * (c - 1))) % c; const pts = routes[route];   // không lặp lại đường vừa bay
    flip = !flip; if (flip) pts.reverse(); santa.start(pts.map(p => at(...p)), st ? .72 : 1.08, st ? 10 : 12);
  }
  const ray = new THREE.Raycaster(), tmp = new THREE.Vector3();
  let last = performance.now();
  function frame(n) {
    const raw = (n - last) / 1000; last = n; step(Math.min(.05, raw)); requestAnimationFrame(frame);
    /* Máy yếu: trung bình dưới khoảng 45 khung hình/giây thì giảm độ nét một nấc */
    if (raw < .25 && quality > .8) { pace = lerp(pace, raw, .03); if (++slow > 90 && pace > .022) { quality = Math.max(.8, renderer.getPixelRatio() - .25); slow = 0; pace = .016; resize(); snapped = true; } }
  }
  function step(dt) {
    clock += dt; now += dt; const t = now; if (!calm) Air.update(dt); aimCamera(dt, t); world.update(dt, t, cam);
    if (state === 'draw') { writing.glow = damp(writing.glow, clock < plan.go + plan.span * .8 ? 1 : 0, 3, dt); if (clock > plan.go + plan.span * .55) writing.fade = Math.max(0, writing.fade - dt * .35); } else if (state === 'done') writing.fade = Math.max(0, writing.fade - dt); else { writing.glow = damp(writing.glow, 0, 4, dt); writing.fade = damp(writing.fade, 1, 3, dt); }
    writing.update(dt);
    if (tree) {
      const s = progress(); tree.U.uFire.value.copy(world.fire.position).setY(world.fire.position.y + 1.1 * world.fire.scale.x); tree.U.uFirePow.value = world.fireLight.intensity / 27 * world.fire.scale.x; tree.U.uFlash.value = world.flash.intensity * .5;
      if (state === 'done' && !(grab && grab.turn)) { tree.spin = damp(tree.spin, calm ? 0 : .1, 1.1, dt); } if (state === 'done' && !(grab && grab.turn)) tree.root.rotation.y += tree.spin * dt; tree.root.updateMatrixWorld(); tree.update(dt, t, s);
      treeShadow.material.opacity = clamp(s.time / 6) * .8; if (Air.gust > .4 && s.time > 8 && Math.random() < dt * 26) { const y = 1 + Math.random() * 4.6, a = Math.random() * TAU, r = spread(y / TREE_H); clumps.drop(tmp.set(Math.sin(a) * r, y + LIFT, Math.cos(a) * r), 3, .2); }
      if (state === 'draw' && clock > plan.end) finale();
    } else treeShadow.material.opacity = 0;
    if (state === 'done' && clock > nextShot) { shoot(); nextShot = clock + (clock - showAt < 30 ? 1.5 + Math.random() * 1.8 : 4 + Math.random() * 4); }
    const ctx = { cam: cam.position, walkers, prints, wide: Math.min(11.5, half(-7) * W / H * .95 + Math.abs(look.x)) }; for (const w of walkers) w.update(dt, t, ctx);
    prints.update(dt); snow.update(t); storm.update(t); clumps.update(dt); fw.update(dt); if (!calm) { if (!santa.update(dt, t) && (state === 'done' || (state === 'intro' && H > 520)) && (santa.next -= dt) < 0) { ride(); santa.next = 20 + Math.random() * 16; } } gifts.update(dt, t, cam, W, H, state === 'intro' ? (STACKED.matches ? .48 : .44) : STACKED.matches ? .42 : .47); hearts.update(dt); $('frost').style.opacity = (Air.gust * .9).toFixed(3); renderer.render(scene, cam);
  }

  /* ---------- giao diện ---------- */
  const tidy = raw => raw.normalize('NFC').replace(/\s+/g, ' ').trim().replace(/(^|[\s-])(\p{L})/gu, (_, a, b) => a + b.toLocaleUpperCase('vi'));
  const input = $('nameInput'), error = $('nameError');
  const fit = () => input.style.setProperty('--input-size', `${clamp(1.5 * 17 / Math.max(17, Array.from(input.value).length), 1.1, 1.5)}rem`);
  const loadFont = name => Promise.race([document.fonts.load(`400 40px ${DISPLAY_FONT}`, name || 'Tên bạn').catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
  let typing = 0; async function rewrite() { const id = ++typing, n = tidy(input.value); await loadFont(n); if (id === typing && state === 'intro') writing.write(n); }
  input.addEventListener('input', () => { error.textContent = ''; input.removeAttribute('aria-invalid'); turn(0); fit(); rewrite(); });

  $('nameForm').addEventListener('submit', async e => {
    e.preventDefault(); if (state !== 'intro') return; const name = tidy(input.value);
    if (!/[\p{L}\p{N}]/u.test(name)) { error.textContent = 'Tuyết vẫn còn trống. Bạn viết tên vào ô trên nhé.'; input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
    state = 'loading'; turn(0); gifts.hush(); input.blur(); if (MusicBox.start(2)) $('player').hidden = false;    // phải gọi ngay trong cú bấm
    await loadFont(name); writing.write(name); writing.fade = 1;
    tree = new NameTree(name, { light, calm, scene, snowLetters: writing.letters }); scene.add(tree.root); frameFx(H * renderer.getPixelRatio());
    plan = calm ? { go: .1, span: .6, lights: 1, lightT: .6, balls: 1, ballT: .5, star: 1.5, starT: .3, end: 2 } : { go: .9, span: tree.span, lights: 12.1, lightT: 2.5, balls: 12.3, ballT: 1.9, star: 14.2, starT: 1.2, end: 15.5 };
    const n = Array.from(name).length; $('outName').textContent = name; $('greeting').style.setProperty('--name-size', n > 16 ? '1.3em' : n > 10 ? '1.55em' : '1.95em'); $('greeting').style.setProperty('--name-size-small', n > 16 ? '1.2em' : n > 10 ? '1.4em' : '1.6em');
    $('outWish').textContent = drawWish(); $('outFact').textContent = `Tên bạn được viết ${tree.nameCount.toLocaleString('vi')} lần trên cây này.`;
    state = 'draw'; clock = 0; document.body.dataset.state = 'draw'; $('intro').inert = true; Air.next = Math.max(Air.next, 5);
  });
  $('againBtn').addEventListener('click', () => {
    gifts.hush(); turn(0);
    state = 'intro'; document.body.dataset.state = 'intro'; $('result').classList.remove('show'); $('result').hidden = true; tree.dispose(); tree = null; grab = null; $('intro').inert = false; input.value = ''; fit(); writing.fade = 0; writing.glow = 0; rewrite(); input.focus({ preventScroll: true });
  });
  const setMute = m => { $('muteBtn').setAttribute('aria-pressed', m); $('muteBtn').setAttribute('aria-label', m ? 'Bật nhạc' : 'Tắt nhạc'); };
  $('muteBtn').addEventListener('click', () => setMute(MusicBox.toggle())); $('nextBtn').addEventListener('click', () => { MusicBox.next(); setMute(false); }); MusicBox.ontrack = s => { $('trackName').textContent = s; };

  /* ---------- chạm, rung, xoay ---------- */
  let grab = null, rustle = 0; const el = $('scene');
  const aim = e => { ray.setFromCamera({ x: e.clientX / W * 2 - 1, y: 1 - e.clientY / H * 2 }, cam); return ray.ray; };
  function treeHit() { if (!tree || state !== 'done') return null; const h = ray.intersectObject(tree.proxy, false)[0]; return h ? h.point : null; }
  function animalHit() { let best = null, bd = 1e9; for (const w of walkers) { const s = w.hold.scale.x, d = ray.ray.distanceToPoint(w.center(tmp)); if (d < Math.max(.3, w.h * .58 * s)) { const z = tmp.distanceTo(cam.position); if (z < bd) { bd = z; best = w; } } } return best && { w: best, z: bd }; }

  el.addEventListener('pointerdown', e => {
    if (upright() && !swipe && (state === 'done' || state === 'intro')) swipe = { id: e.pointerId, x0: e.clientX, x: e.clientX, from: look.x, v: 0, at: e.timeStamp, moved: false, sky: false };
    aim(e); const p = treeHit(), a = animalHit(), g = state === 'loading' ? null : gifts.hit(ray.ray);
    let m = rackHit(true);                                  // rìa vùng chạm của giàn pháo nhường cho hộp quà phía sau
    if (g && (!p || g.z < p.distanceTo(cam.position) + .3) && (!a || g.z < a.z + .2) && (!m || g.z < m.z)) { gifts.tap(g.box); return; }
    m = m || rackHit(); if (m && (!p || m.z < p.distanceTo(cam.position)) && (!a || m.z < a.z + .3)) { ignite(m); return; }
    if (a && (!p || a.z < p.distanceTo(cam.position) + .4)) { a.w.joy = 1.8; a.w.gaze = 'cam'; a.w.jump(2.8); hearts.puff(a.w.center(tmp.clone()).add(new THREE.Vector3(0, a.w.h * .5, 0)), 7); MusicBox.squeak(a.w.voice); return; }
    if (p) { swipe = null; grab = { id: e.pointerId, x: e.clientX, x0: e.clientX, y0: e.clientY, turn: false }; el.setPointerCapture(e.pointerId); tree.touch(0, p, ray.ray.direction, 1); tree.poke(p, ray.ray.direction, 1); clumps.drop(p, 60, .6, ray.ray.direction); MusicBox.rustle(1); return; }
    if (state === 'done' && e.clientY < H * .62) { if (swipe) swipe.sky = true; else shoot(undefined, e.clientX / W, e.clientY / H); }
  });
  el.addEventListener('pointermove', e => {
    aim(e); if (!tree || state !== 'done') { if (e.pointerType === 'mouse') el.style.cursor = rackHit() || gifts.hit(ray.ray) ? 'pointer' : ''; return; } const p = treeHit();
    if (grab && grab.id === e.pointerId) {
      const dx = e.clientX - grab.x; grab.x = e.clientX; if (Math.abs(e.clientX - grab.x0) > 8) grab.turn = true;
      if (grab.turn) { const a = dx * .0085; tree.root.rotation.y += a; tree.spin = damp(tree.spin, clamp(a * 50, -3.5, 3.5), 14, .016); tree.sway.vx += dx * .0009; for (const b of tree.balls) { b.vx -= dx * .012; } }
      if (p) { tree.root.updateMatrixWorld(); tree.touch(0, p, ray.ray.direction, .85); if ((rustle += Math.abs(dx)) > 90) { rustle = 0; clumps.drop(p, 8, .35, ray.ray.direction); MusicBox.rustle(.5); } }
    } else if (e.pointerType === 'mouse') { if (p) tree.touch(1, p, ray.ray.direction, .38); else tree.release(1); el.style.cursor = p || animalHit() ? 'grab' : 'pointer'; }
  });
  /* Vuốt ngang để dời tầm nhìn; chạm không vuốt lên trời thì vẫn bắn pháo hoa */
  addEventListener('pointermove', e => {
    if (!swipe || swipe.id !== e.pointerId) return; if (!swipe.moved && Math.abs(e.clientX - swipe.x0) < 9) return;
    if (!swipe.moved) { swipe.moved = true; swipe.x0 = swipe.x = e.clientX; swipe.from = look.x; swipe.at = e.timeStamp; }
    const per = 2 * half(0) * W / H / W * 1.35, gap = Math.max(1, e.timeStamp - swipe.at); swipe.v = lerp(swipe.v, -(e.clientX - swipe.x) * per / gap, .4); swipe.x = e.clientX; swipe.at = e.timeStamp; turn(swipe.from - (e.clientX - swipe.x0) * per);
  });
  const lift = e => {
    if (!swipe || swipe.id !== e.pointerId) return; const s = swipe; swipe = null;
    if (s.moved) { if (e.timeStamp - s.at < 80) turn(look.goal + clamp(s.v * 260, -3, 3)); } else if (s.sky && e.type === 'pointerup' && state === 'done') shoot(undefined, e.clientX / W, e.clientY / H);
  }; addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
  $('lookLeft').addEventListener('click', () => turn([...look.stops].reverse().find(s => s < look.goal - .6) ?? look.stops[0]));
  $('lookRight').addEventListener('click', () => turn(look.stops.find(s => s > look.goal + .6) ?? look.stops[3]));
  addEventListener('pointermove', e => { if (swipe && swipe.moved) return; mouse.x = e.clientX / W * 2 - 1; mouse.y = e.clientY / H * 2 - 1; });
  const drop = e => { if (grab && grab.id === e.pointerId) { grab = null; tree && tree.release(0); } }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop); el.addEventListener('pointerleave', () => tree && tree.release(1));

  /* ---------- ảnh lưu: trọn khung cảnh, khổ ngang 16:9 trên mọi máy ---------- */
  function card() {
    const w = light ? 1920 : 2560, h = w * 9 / 16, u = h / 1080, out = makeCanvas(w, h), g = out.getContext('2d'), pr = renderer.getPixelRatio(), old = { ...shot }, kept = { x: sky.x, y: sky.y };
    const lit = () => { world.update(0, now, cam); tree.U.uFire.value.copy(world.fire.position).setY(world.fire.position.y + 1.1 * world.fire.scale.x); tree.U.uFirePow.value = world.fireLight.intensity / 27 * world.fire.scale.x; };

    /* lùi máy quay để lấy từ hồ băng bên trái tới xe trượt bên phải */
    arrange(false, true); renderer.setPixelRatio(1); renderer.setSize(w, h, false); cam.aspect = w / h; cam.position.set(0, 2.9, 18.2); cam.lookAt(0, 3.5, 0); cam.setViewOffset(w, h, w * (.5 - .62), h * (.5 - .53), w, h); cam.updateMatrixWorld(); frameFx(h);
    moon.uMoon.value.set(.262, .236, -1); moon.uMoonR.value = .052; lit(); const untuck = gifts.tuck(cam); renderer.render(scene, cam); g.drawImage(renderer.domElement, 0, 0); untuck();

    arrange(STACKED.matches); renderer.setPixelRatio(pr); renderer.setSize(W, H, false); cam.aspect = W / H; Object.assign(shot, old); Object.assign(sky, kept); snapped = true; frameFx(H * pr); aimCamera(0, now); lit(); renderer.render(scene, cam);

    /* lời chúc ở góc trái như trên màn hình */
    const v = g.createRadialGradient(0, 0, 0, 0, 0, w * .5); v.addColorStop(0, 'rgba(6,16,38,.55)'); v.addColorStop(1, 'rgba(6,16,38,0)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
    const x = 84 * u, wide = w * .40, write = (text, y, color, halo, r) => { g.fillStyle = color; g.shadowColor = 'rgba(5,14,32,.9)'; g.shadowBlur = 22 * u; g.fillText(text, x, y); g.shadowColor = halo; g.shadowBlur = r * u; g.fillText(text, x, y); };
    g.font = `400 ${50 * u}px ${DISPLAY_FONT}`; write('Giáng sinh an yên,', 122 * u, '#e6f0ff', 'rgba(150,195,255,.6)', 22);
    let px = 112; do g.font = `400 ${(px -= 4) * u}px ${DISPLAY_FONT}`; while (px > 40 && g.measureText(tree.name).width > wide); let y = (136 + px * .86) * u; write(tree.name, y, '#ffbe73', 'rgba(255,170,90,.75)', 40);
    g.font = `500 ${33 * u}px ${TEXT_FONT}`; y += 68 * u; let line = ''; for (const word of $('outWish').textContent.split(' ')) { const next = line ? line + ' ' + word : word; if (line && g.measureText(next).width > w * .34) { write(line, y, '#e6f0ff', 'rgba(150,195,255,.5)', 16); y += 45 * u; line = word; } else line = next; } write(line, y, '#e6f0ff', 'rgba(150,195,255,.5)', 16);
    return out;
  }
  const flash = (btn, text) => { const old = btn.dataset.label || (btn.dataset.label = btn.textContent); btn.textContent = text; clearTimeout(btn.timer); btn.timer = setTimeout(() => { btn.textContent = old; }, 2200); };
  $('saveBtn').addEventListener('click', () => card().toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `Giang sinh an yen - ${tree.name}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); flash($('saveBtn'), 'Đã lưu ảnh'); }, 'image/png'));
  $('linkBtn').hidden = !location.protocol.startsWith('http');
  $('linkBtn').addEventListener('click', async () => { const l = `${location.origin}${location.pathname}?ten=${encodeURIComponent(tree.name)}`; try { await navigator.clipboard.writeText(l); flash($('linkBtn'), 'Đã chép liên kết'); } catch { prompt('Chép liên kết này:', l); } });

  /* ---------- khởi động ---------- */
  resize(); let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { resize(); if (state === 'intro') rewrite(); }, 100); });
  const given = new URLSearchParams(location.search).get('ten'); if (given) input.value = tidy(given).slice(0, 24); fit(); rewrite(); if (matchMedia('(hover: hover)').matches) input.focus({ preventScroll: true });
  requestAnimationFrame(frame);

})();
