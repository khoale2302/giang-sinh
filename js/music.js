/* Hộp nhạc Giáng sinh: tổng hợp trực tiếp bằng Web Audio, không cần tệp âm thanh.
   Cả bốn bài đều thuộc phạm vi công cộng.
   Cách ghi giai điệu: "Nốt quãng:số phách", "|" ngăn ô nhịp, "-" là lặng. */
const SONGS = [
  {
    title: 'Jingle Bells', bpm: 188, beats: 4, shift: 0, style: 'sleigh',
    melody: `
      G4:1 E5:1 D5:1 C5:1 | G4:3 G4:.5 G4:.5 | G4:1 E5:1 D5:1 C5:1 | A4:4 |
      A4:1 F5:1 E5:1 D5:1 | B4:4 | G5:1 G5:1 F5:1 D5:1 | E5:4 |
      G4:1 E5:1 D5:1 C5:1 | G4:4 | G4:1 E5:1 D5:1 C5:1 | A4:3 A4:1 |
      A4:1 F5:1 E5:1 D5:1 | G5:1 G5:1 G5:1 G5:1 | A5:1 G5:1 F5:1 D5:1 | C5:2 G5:2 |
      E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:.5 | E5:4 |
      F5:1 F5:1 F5:1.5 F5:.5 | F5:1 E5:1 E5:1 E5:.5 E5:.5 | E5:1 D5:1 D5:1 E5:1 | D5:2 G5:2 |
      E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:.5 | E5:4 |
      F5:1 F5:1 F5:1.5 F5:.5 | F5:1 E5:1 E5:1 E5:.5 E5:.5 | G5:1 G5:1 F5:1 D5:1 | C5:4`,
    chords: 'C C C F F G G C  C C C F F G G C  C C C C F C D G  C C C C F C G C',
    repeat: 2
  },
  {
    title: 'We Wish You a Merry Christmas', bpm: 164, beats: 3, shift: 0, style: 'waltz',
    melody: `
      -:2 G4:1 |
      C5:1 C5:.5 D5:.5 C5:.5 B4:.5 | A4:1 A4:1 A4:1 | D5:1 D5:.5 E5:.5 D5:.5 C5:.5 | B4:1 G4:1 G4:1 |
      E5:1 E5:.5 F5:.5 E5:.5 D5:.5 | C5:1 A4:1 G4:.5 G4:.5 | A4:1 D5:1 B4:1 | C5:2 G4:1 |
      C5:1 C5:1 C5:1 | B4:2 B4:1 | C5:1 B4:1 A4:1 | G4:2 D5:1 |
      E5:1 D5:1 C5:1 | G5:1 G4:1 G4:.5 G4:.5 | A4:1 D5:1 B4:1 | C5:3`,
    chords: 'C C F D G E Am G C C G F G C C G C',
    repeat: 2
  },
  {
    title: 'O Tannenbaum', bpm: 92, beats: 3, shift: 0, style: 'harp',
    melody: `
      -:2.5 C4:.5 |
      F4:.75 F4:.25 F4:1.5 G4:.5 | A4:.75 A4:.25 A4:1.5 A4:.5 | G4:.5 A4:.5 A#4:1 E4:1 | G4:1 F4:1.5 C4:.5 |
      F4:.75 F4:.25 F4:1.5 G4:.5 | A4:.75 A4:.25 A4:1.5 A4:.5 | G4:.5 A4:.5 A#4:1 E4:1 | G4:1 F4:1.5 C5:.5 |
      C5:.5 A4:.5 D5:1.5 C5:.5 | C5:.5 A#4:.5 A#4:1.5 A#4:.5 | A#4:.5 G4:.5 C5:1.5 A#4:.5 | A#4:.5 A4:.5 A4:1.5 C4:.5 |
      F4:.75 F4:.25 F4:1.5 G4:.5 | A4:.75 A4:.25 A4:1.5 A4:.5 | G4:.5 A4:.5 A#4:1 E4:1 | G4:1 F4:2`,
    chords: 'F F F C F F F C F F C C F F F C F',
    repeat: 2
  },
  {
    title: 'Đêm Thánh Vô Cùng', bpm: 84, beats: 3, shift: 0, style: 'harp',
    melody: `
      G4:1.5 A4:.5 G4:1 | E4:3 | G4:1.5 A4:.5 G4:1 | E4:3 |
      D5:2 D5:1 | B4:3 | C5:2 C5:1 | G4:3 |
      A4:2 A4:1 | C5:1.5 B4:.5 A4:1 | G4:1.5 A4:.5 G4:1 | E4:3 |
      A4:2 A4:1 | C5:1.5 B4:.5 A4:1 | G4:1.5 A4:.5 G4:1 | E4:3 |
      D5:2 D5:1 | F5:1.5 D5:.5 B4:1 | C5:3 | E5:3 |
      C5:1 G4:1 E4:1 | G4:1.5 F4:.5 D4:1 | C4:3 | C4:3`,
    chords: 'C C C C G G C C F F C C F F C C G G C C C G C C',
    repeat: 1
  }
];

const MusicBox = (() => {
  const SEMI = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  const freq = midi => 440 * Math.pow(2, (midi - 69) / 12);
  const midiOf = name => { const m = name.match(/^([A-G]#?)(\d)$/); return SEMI[m[1]] + (Number(m[2]) + 1) * 12; };

  /* Dựng toàn bộ một bài thành danh sách sự kiện có mốc thời gian */
  function compile(song) {
    const beat = 60 / song.bpm, events = [];
    const bars = song.melody.split('|').map(b => b.trim()).filter(Boolean);
    const chords = song.chords.trim().split(/\s+/);
    let bar0 = 0;
    for (let rep = 0; rep < song.repeat; rep++) {
      bars.forEach((bar, i) => {
        let at = 0;
        for (const tok of bar.split(/\s+/)) {
          const [n, d] = tok.split(':'), dur = Number(d);
          if (n !== '-') events.push({ t: (bar0 + at) * beat, kind: 'bell', midi: midiOf(n) + 12 + song.shift, dur: dur * beat, vel: at === 0 ? 1 : .82 });
          at += dur;
        }
        const pickup = i === 0 && bar.startsWith('-');
        if (!pickup) accompany(events, song, chords[i], bar0, beat);
        bar0 += song.beats;
      });
    }
    events.sort((a, b) => a.t - b.t);
    return { events, length: bar0 * beat };
  }

  function accompany(events, song, chord, bar0, beat) {
    const minor = chord.endsWith('m');
    let root = 48 + SEMI[chord.replace('m', '')] + song.shift;
    if (root > 54) root -= 12;
    const third = root + (minor ? 3 : 4), fifth = root + 7;
    const add = (b, kind, midi, vel, dur = 1) => events.push({ t: (bar0 + b) * beat, kind, midi, vel, dur: dur * beat });
    if (song.style === 'sleigh') {
      add(0, 'bass', root - 12, 1, 1.6); add(2, 'bass', fifth - 12, .8, 1.6);
      for (const b of [1, 3]) for (const m of [third + 12, fifth + 12, root + 12]) add(b, 'pluck', m, .7);
      for (let b = 0; b < 4; b++) add(b, 'shaker', 0, b % 2 ? .55 : 1);
    } else if (song.style === 'waltz') {
      add(0, 'bass', root - 12, 1, 1.6);
      for (const b of [1, 2]) for (const m of [third + 12, fifth + 12]) add(b, 'pluck', m, .75);
      add(0, 'shaker', 0, .7);
    } else {
      add(0, 'bass', root - 12, .9, 2.8);
      [root, fifth, root + 12, third + 12, fifth + 12, third + 12].forEach((m, k) => add(k / 2, 'pluck', m + 12, .55));
      for (const m of [root + 12, third + 12, fifth + 12]) add(0, 'pad', m, .5, 3);
    }
  }

  let ac, master, wet, noise, bus, timer;
  let current = null, index = 0, muted = false, onTrack = () => {};

  function setup(context) {
    ac = context;
    master = ac.createGain();
    master.gain.value = .75;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp).connect(ac.destination);

    /* Tiếng vang như trong một nhà thờ nhỏ */
    const len = ac.sampleRate * 2.4, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    const conv = ac.createConvolver(); conv.buffer = ir;
    wet = ac.createGain(); wet.gain.value = .32;
    wet.connect(conv).connect(master);

    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  }

  function newBus() {
    const g = ac.createGain();
    g.connect(master); g.connect(wet);
    return g;
  }

  function tone(out, t, f, type, peak, attack, decay) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(.0001, t + attack + decay);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + attack + decay + .05);
  }

  function hiss(out, t, type, f, q, peak, decay) {
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    g.gain.setValueAtTime(peak, t);
    g.gain.exponentialRampToValueAtTime(.0001, t + decay);
    s.connect(fl).connect(g).connect(out);
    s.start(t, Math.random() * .4); s.stop(t + decay + .05);
    return fl;
  }

  function perform(e, t, out) {
    const f = freq(e.midi), v = e.vel;
    switch (e.kind) {
      case 'bell':
        tone(out, t, f, 'sine', .21 * v, .004, Math.min(2, 1 + e.dur * .5));
        tone(out, t, f * 2.005, 'sine', .05 * v, .003, .7);
        tone(out, t, f * 3.01, 'sine', .045 * v, .002, .16);
        tone(out, t, f / 2, 'triangle', .07 * v, .01, .5 + e.dur * .5);
        break;
      case 'pluck': tone(out, t, f, 'triangle', .055 * v, .006, .45); break;
      case 'pad': tone(out, t, f, 'sine', .035 * v, .5, e.dur); break;
      case 'bass':
        tone(out, t, f, 'triangle', .19 * v, .012, e.dur);
        tone(out, t, f * 2, 'sine', .06 * v, .01, e.dur * .6);
        break;
      case 'shaker':
        hiss(out, t, 'bandpass', 8200, 1.6, .075 * v, .09);
        tone(out, t, 5230, 'sine', .006 * v, .002, .12);
        tone(out, t, 6644, 'sine', .005 * v, .002, .1);
        break;
    }
  }

  function pump() {
    if (!current || ac.state !== 'running') return;
    const horizon = ac.currentTime + 2.4;
    while (current.i < current.events.length) {
      const e = current.events[current.i];
      if (current.start + e.t > horizon) break;
      perform(e, Math.max(ac.currentTime, current.start + e.t), bus);
      current.i++;
    }
    if (ac.currentTime > current.start + current.length + 1.2) play(index + 1);
  }

  function play(i) {
    index = (i + SONGS.length) % SONGS.length;
    if (bus) {
      const old = bus;
      old.gain.setTargetAtTime(0, ac.currentTime, .12);
      setTimeout(() => old.disconnect(), 900);
    }
    bus = newBus();
    current = { ...compile(SONGS[index]), start: ac.currentTime + .35, i: 0 };
    clearInterval(timer);
    timer = setInterval(pump, 250);
    pump();
    onTrack(SONGS[index].title);
  }

  return {
    compile,
    get muted() { return muted; },
    set ontrack(fn) { onTrack = fn; },
    /* Trình duyệt chỉ cho phát tiếng sau một cú bấm, nên gọi hàm này ngay trong sự kiện bấm */
    start(first = 0) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      if (!ac) {
        /* Trên iPhone: vẫn phát khi máy đang gạt nút im lặng (Safari mới) */
        if (navigator.audioSession) navigator.audioSession.type = 'playback';
        setup(new AC());
        document.addEventListener('visibilitychange', () => {
          if (!muted) document.hidden ? ac.suspend() : ac.resume();
        });
      }
      if (!muted) ac.resume();
      play(first);
      return true;
    },
    next() {
      if (!ac) return;
      if (muted) this.toggle();
      play(index + 1);
    },
    toggle() {
      muted = !muted;
      if (ac) muted ? ac.suspend() : ac.resume();
      return muted;
    },
    chime() {
      if (!ac || muted) return;
      const out = bus || master;
      [84, 88, 91, 96, 100, 103, 108].forEach((m, k) => tone(out, ac.currentTime + k * .06, freq(m), 'sine', .07, .003, 1.4));
    },
    /* Tiếng "bụp" khi một chiếc bánh chữ dính lên cây, cao dần theo từng chữ */
    pop(k = 0) {
      if (!ac || muted) return;
      const scale = [72, 74, 76, 79, 81, 84, 86, 88];
      tone(wet, ac.currentTime, freq(scale[k % 8]), 'triangle', .13, .003, .22);
      tone(master, ac.currentTime, freq(scale[k % 8] - 12), 'sine', .1, .002, .1);
    },
    /* Tiếng chào của từng con vật: hai nốt lượn lên */
    squeak(k = 0) {
      if (!ac || muted) return;
      const t = ac.currentTime, f = [520, 300, 1150, 400, 880, 1500][k % 6];
      for (const d of [0, .13]) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f * (d ? 1.15 : 1), t + d);
        o.frequency.exponentialRampToValueAtTime(f * (d ? 1.7 : 1.35), t + d + .08);
        g.gain.setValueAtTime(.0001, t + d);
        g.gain.exponentialRampToValueAtTime(.16, t + d + .015);
        g.gain.exponentialRampToValueAtTime(.0001, t + d + .12);
        o.connect(g); g.connect(master); g.connect(wet);
        o.start(t + d); o.stop(t + d + .15);
      }
    },
    /* Gió rít: tiếng ồn qua bộ lọc lên rồi xuống */
    wind(len = 4) {
      if (!ac || muted) return;
      const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.Q.value = 1.6;
      f.frequency.setValueAtTime(240, t); f.frequency.linearRampToValueAtTime(760, t + len * .42); f.frequency.linearRampToValueAtTime(260, t + len);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.2, t + len * .4); g.gain.linearRampToValueAtTime(.0001, t + len);
      s.connect(f).connect(g); g.connect(master); g.connect(wet); s.start(t); s.stop(t + len + .1);
    },
    /* Cành lá xào xạc và chuông nhỏ khi chạm vào cây */
    rustle(power = 1) {
      if (!ac || muted) return;
      const t = ac.currentTime;
      for (let i = 0; i < 4; i++) hiss(master, t + i * .045, 'bandpass', 2600 + Math.random() * 2600, .8, .07 * power, .12);
      tone(wet, t + .03, freq([91, 93, 96, 98, 103][Math.floor(Math.random() * 5)]), 'sine', .05 * power, .002, .9);
    },
    /* Lục lạc của đoàn tuần lộc, gần dần rồi xa dần */
    bells(len = 12) {
      if (!ac || muted) return;
      const t = ac.currentTime + .3;
      for (let i = 0; i < len * 4.2; i++) { const q = i / (len * 4.2), v = Math.sin(q * Math.PI) ** 2 * (i % 2 ? .55 : 1); for (const f of [4180, 5230, 6420]) tone(wet, t + q * len + Math.random() * .012, f * (1 + (Math.random() - .5) * .02), 'sine', .011 * v + .0002, .002, .13); }
    },
    /* Hộp quà lắc lạch cạch */
    shake() {
      if (!ac || muted) return; const t = ac.currentTime;
      for (let i = 0; i < 5; i++) { hiss(master, t + i * .085, 'bandpass', 1500 + (i % 2) * 700, 1.4, .10, .06); tone(master, t + i * .085, 190 + (i % 2) * 50, 'triangle', .06, .002, .07); }
    },
    /* Nắp bật "tách", giấy xé và chuỗi chuông lấp lánh */
    unwrap() {
      if (!ac || muted) return; const t = ac.currentTime;
      hiss(master, t, 'highpass', 2400, .7, .13, .22); tone(master, t, 330, 'sine', .16, .002, .12); tone(master, t + .04, 660, 'sine', .10, .002, .14);
      [79, 83, 86, 91, 95, 98].forEach((m, k) => tone(wet, t + .12 + k * .065, freq(m), 'sine', .065, .003, .9));
    },
    /* Phụt khỏi ống rồi rít cao dần */
    launch(len = 1.2) {
      if (!ac || muted) return;
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      hiss(master, t, 'lowpass', 420, .7, .3, .22); hiss(master, t + .03, 'bandpass', 1900, .6, .06, len * .8);
      o.type = 'sine'; o.frequency.setValueAtTime(620, t + .08); o.frequency.exponentialRampToValueAtTime(1750, t + len);
      g.gain.setValueAtTime(.0001, t + .08); g.gain.linearRampToValueAtTime(.028, t + len * .35); g.gain.linearRampToValueAtTime(.0001, t + len);
      o.connect(g); g.connect(master); g.connect(wet); o.start(t + .08); o.stop(t + len + .05);
    },
    boom(power = 1) {
      if (!ac || muted) return;
      const t = ac.currentTime;
      const fl = hiss(wet, t, 'lowpass', 900, .6, .34 * power, .9);
      fl.frequency.exponentialRampToValueAtTime(90, t + .7);
      hiss(master, t, 'lowpass', 420, .5, .16 * power, .35);
      for (let k = 0; k < 9; k++) hiss(wet, t + .35 + Math.random() * .8, 'highpass', 4200, .7, .035 * power, .04);
    },
    /* Dựng thử ngoại tuyến để đo âm lượng */
    async render(i, seconds) {
      const saved = [ac, master, wet, noise];
      const off = new OfflineAudioContext(2, 44100 * seconds, 44100);
      setup(off);
      const out = newBus();
      compile(SONGS[i]).events.filter(e => e.t < seconds).forEach(e => perform(e, e.t + .05, out));
      const buf = await off.startRendering();
      [ac, master, wet, noise] = saved;
      return buf;
    }
  };
})();
