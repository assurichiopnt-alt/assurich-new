/* ASSURICH · Gift-box explosion, played right after the intro video (Classic page)
   box drops in -> shakes -> BOOM -> greeting + fireworks -> confetti falls over the page
   1 Jan – 20 Feb: no box. A Chinese scroll unrolls with the ASSURICH Robotics logo + HAPPY NEW YEAR, red/gold fireworks.
   Auto on: 1 Dec – 20 Feb (Christmas gift box in Dec, Chinese New Year look 1 Jan – 20 Feb).  Preview any time: ?gift=1 (also replays the intro).  Off: ?gift=0
   API: GiftBoom.on (boolean), GiftBoom.play(onReveal, soundOn) */
(function () {
  'use strict';
  /* ---------- settings ---------- */
  var now = new Date(), mo = now.getMonth(), da = now.getDate();
  var YEAR = mo === 11 ? now.getFullYear() + 1 : now.getFullYear();
  var CNY = mo === 0 || (mo === 1 && da <= 20);                        /* 1 Jan - 20 Feb: Chinese New Year look */
  var SUB = CNY ? 'HAPPY NEW YEAR' : 'WISHING YOU';
  var TITLE = CNY ? String(YEAR) : 'HAPPINESS';
  var SUB2 = CNY ? '新年快乐 · 万事如意' : 'Merry Christmas & Happy New Year ' + YEAR;
  var T_LAND = .75, T_SHAKE = 1.15, T_OPEN = 2.35, T_BOOM = 3, T_END = 7.7; /* seconds */
  if (CNY) { T_SHAKE = .05; T_BOOM = .95; T_END = 6.6; }               /* no box to drop and shake: glow gathers, then the scroll opens */

  var qs = /[?&]gift=([01])/.exec(location.search);
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = !reduce && (qs ? qs[1] === '1' : (mo === 11 || mo === 0 || (mo === 1 && da <= 20)));
  window.GiftBoom = { on: on, play: play };
  if (!on) return;
  var LOGO = (/^(.*\/)js\/[^\/]*$/.exec((document.currentScript || {}).src || '') || [0, ''])[1] + 'assets/brand/assurich-robotics.webp';
  if (CNY) new Image().src = LOGO;                                     /* ready before the intro ends */

  var css = document.createElement('style');
  css.textContent = [
    '#gift{position:fixed;inset:0;z-index:9999;overflow:hidden;cursor:pointer}',
    '#gift .g-bg{position:absolute;inset:0;transition:opacity 1s ease;background:radial-gradient(120% 60% at 50% 88%,rgba(255,176,84,.34),rgba(38,72,150,.28) 42%,transparent 72%),linear-gradient(180deg,#040a1f,#0a1c4a 62%,#050d24)}',
    CNY ? '#gift .g-bg{background:radial-gradient(120% 60% at 50% 88%,rgba(255,196,84,.42),rgba(190,20,20,.35) 42%,transparent 72%),linear-gradient(180deg,#2a0204,#7a0309 62%,#3a0205)}' : '',
    '#gift canvas{position:absolute;inset:0;width:100%;height:100%}',
    '#gift .g-flash{position:absolute;inset:0;background:#fff6dc;opacity:0;pointer-events:none}',
    '#gift .g-txt{position:absolute;z-index:2;left:0;right:0;top:42%;transform:translateY(-50%);text-align:center;padding:0 16px;pointer-events:none;opacity:0;transition:opacity .7s}',
    '#gift .g-txt.in{opacity:1}',
    '#gift .g-t{font:900 clamp(50px,13vw,200px)/1.12 Archivo,"Arial Black",Arial,sans-serif;white-space:nowrap;letter-spacing:-.01em;',
    'background:linear-gradient(100deg,#ffdc7a 0%,#fff8dc 22%,#ffc93c 42%,#fffbe8 52%,#ffb925 66%,#fff0b8 84%,#ffd257 100%) 0 0/220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #8a4a06) drop-shadow(0 10px 26px rgba(0,0,0,.6))}',
    '#gift .in .g-t{animation:gPop .95s cubic-bezier(.16,1.3,.35,1) both,gShine 2.6s linear .4s infinite}',
    '#gift .g-s{font:800 clamp(18px,3.2vw,48px)/1.3 Archivo,Arial,sans-serif;letter-spacing:.24em;margin-right:-.24em;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.75)}',
    '#gift .g-s2{font:600 clamp(14px,1.6vw,24px)/1.4 Poppins,Arial,sans-serif;color:#ffe29a;margin-top:10px;text-shadow:0 2px 12px rgba(0,0,0,.8)}',
    '#gift .in .g-s{animation:gUp .7s ease-out .55s both}#gift .in .g-s2{animation:gUp .7s ease-out .8s both}',
    '@keyframes gPop{0%{transform:translateY(24vh) scale(.05);opacity:0}30%{opacity:1}100%{transform:none}}',
    '@keyframes gShine{to{background-position:-220% 0}}',
    '@keyframes gUp{from{opacity:0;transform:translateY(26px)}}',
    '#gift button{position:absolute;bottom:20px;z-index:4;font-size:12px;letter-spacing:.2em;color:#e3e7ee;border:1px solid rgba(255,255,255,.35);padding:8px 14px;border-radius:99px;background:rgba(0,0,0,.65);transition:opacity .4s;cursor:pointer}',
    '#gift .g-skip{right:20px}#gift .g-snd{left:20px}',
    CNY ? [
      '#gift .g-bg:after{content:"";position:absolute;left:0;right:0;bottom:0;height:34%;opacity:.3;background:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="40" fill="#7a0309" stroke="#ffcf5a" stroke-width="1.6"><g id="a"><circle cx="40" cy="40" r="38"/><circle cx="40" cy="40" r="27"/><circle cx="40" cy="40" r="16"/><circle cx="40" cy="40" r="6"/></g><g><circle cx="0" cy="60" r="38"/><circle cx="0" cy="60" r="27"/><circle cx="0" cy="60" r="16"/><circle cx="80" cy="60" r="38"/><circle cx="80" cy="60" r="27"/><circle cx="80" cy="60" r="16"/></g></svg>') + '") 50% 100%/80px 40px;-webkit-mask:linear-gradient(transparent,#000);mask:linear-gradient(transparent,#000)}',
      '#gift .g-txt{top:49%}',
      '#gift .g-plate{--w:min(80vw,78vh,600px);position:relative;width:var(--w);height:calc(var(--w)*.53);margin:0 auto calc(var(--w)*.05);filter:drop-shadow(0 16px 34px rgba(0,0,0,.55))}',
      '#gift .g-paper{position:absolute;inset:4% 0;display:grid;place-items:center;background:radial-gradient(circle at 50% 45%,#fffdf5,#fff3d6 75%,#f6dfae);border:solid #c9982f;border-width:3px 0;clip-path:inset(0 50%)}',
      '#gift .g-paper:before{content:"";position:absolute;inset:3.5% 5%;border:1.5px solid #d9a93f;outline:1px solid rgba(217,169,63,.5);outline-offset:3px}',
      '#gift .g-paper img{position:relative;display:block;width:80%;height:auto}',
      '#gift .g-rod{position:absolute;top:0;bottom:0;width:4.4%;left:47.8%;border-radius:5px;background:linear-gradient(90deg,#6b0207,#e3262b 42%,#8e0509)}',
      '#gift .g-rod:before,#gift .g-rod:after{content:"";position:absolute;left:12%;right:12%;height:6%;background:linear-gradient(90deg,#a8741d,#ffe9a6 45%,#b57f22);border-radius:4px}',
      '#gift .g-rod:before{top:-5%}#gift .g-rod:after{bottom:-5%}',
      '#gift .in .g-paper{animation:gOpen 1.1s cubic-bezier(.3,.9,.3,1) .1s both}',
      '#gift .in .g-rod{animation:gRodL 1.1s cubic-bezier(.3,.9,.3,1) .1s both}#gift .in .g-rod+.g-rod{animation-name:gRodR}',
      '@keyframes gOpen{to{clip-path:inset(0 0)}}@keyframes gRodL{to{left:-2.2%}}@keyframes gRodR{to{left:97.8%}}',
      '#gift .g-s{font-size:min(5.6vw,5vh,42px)}#gift .g-t{font-size:min(25vw,19vh,170px);line-height:1.05}',
      '#gift .g-s2{font:900 min(6vw,4.4vh,36px)/1.3 "Noto Serif SC","Songti SC","SimSun","Microsoft YaHei",serif;letter-spacing:.14em;margin-top:4px}',
      '#gift .g-lan{position:absolute;top:0;width:min(17vw,15vh,130px);z-index:1;transform-origin:50% 0;animation:gSway 3.4s ease-in-out infinite;transition:opacity .7s;filter:drop-shadow(0 0 18px rgba(255,90,40,.6))}',
      '#gift .g-lan svg{display:block;width:100%;height:auto;stroke:none}#gift .g-lan.l{left:5%}#gift .g-lan.r{right:5%;animation-delay:-1.7s}#gift.out .g-lan{opacity:0}',
      '@keyframes gSway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}'
    ].join('') : '',
    '#gift.out{pointer-events:none}#gift.out .g-bg,#gift.out .g-txt,#gift.out button{opacity:0}'
  ].join('');
  document.head.appendChild(css);

  /* ---------- small helpers ---------- */
  function R(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.random() * a.length | 0]; }
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lerp3(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function rgb(c, k) { return 'rgb(' + cl(c[0] * k, 0, 255) + ',' + cl(c[1] * k, 0, 255) + ',' + cl(c[2] * k, 0, 255) + ')'; }
  function rot(p, r) { /* yaw, then pitch, then roll */
    var x = p[0], y = p[1], z = p[2], c, s, t;
    c = Math.cos(r[1]); s = Math.sin(r[1]); t = x * c + z * s; z = z * c - x * s; x = t;
    c = Math.cos(r[0]); s = Math.sin(r[0]); t = y * c - z * s; z = y * s + z * c; y = t;
    c = Math.cos(r[2]); s = Math.sin(r[2]); t = x * c - y * s; y = x * s + y * c; x = t;
    return [x, y, z];
  }
  var RED = [214, 22, 44], GOLD = [255, 196, 60];
  var CONF = CNY ? ['#ff2d2d', '#ffd21f', '#ffb01f', '#ffe08a', '#d7141a', '#fff1c2'] : ['#ff2d46', '#ffd21f', '#22e06b', '#2fa8ff', '#ff5fd2', '#ffffff', '#ffb01f'];
  var FW = CNY ? ['255,210,90', '255,80,60', '255,178,40', '255,236,170'] : ['255,210,90', '90,190,255', '255,90,110', '120,255,170', '255,130,230', '255,255,255'];

  /* ---------- box geometry: pieces that move as rigid bodies ---------- */
  function quad(a, b, c, d, col, trim) { return { p: [a, b, c, d], col: col, trim: trim }; }
  function buildBox() {
    var P = [], i, a, H = 1.5;
    for (i = 0; i < 4; i++) { /* walls, each facing +z then turned */
      P.push({ pos: [0, 0, 0], pre: i * Math.PI / 2, off: [0, 0, 1], wall: 1,
        q: [quad([-1, 0, 0], [1, 0, 0], [1, H, 0], [-1, H, 0], RED, 'wall')] });
    }
    var w = 1.12, h = .36, lid = [];
    lid.push(quad([-w, h, w], [w, h, w], [w, h, -w], [-w, h, -w], [250, 44, 66], 'top'));
    lid.push(quad([-w, 0, w], [-w, 0, -w], [w, 0, -w], [w, 0, w], [120, 8, 22]));
    for (i = 0; i < 4; i++) {
      a = [0, i * Math.PI / 2, 0];
      lid.push(quad(rot([-w, 0, w], a), rot([w, 0, w], a), rot([w, h, w], a), rot([-w, h, w], a), [232, 30, 54], 'side'));
    }
    var bow = [], N = 12, k, j, pt = function (t) { /* one loop, seen from the front */
      var s = Math.sin(Math.PI * t);
      return [s * 1.0, .04 + .62 * s * (1 - Math.cos(Math.PI * t)) * .75, 0]; };
    for (k = 0; k < 4; k++) for (j = 0; j < N; j++) {
      var A = pt(j / N), B = pt((j + 1) / N), wa = .06 + .2 * Math.sin(Math.PI * j / N), wb = .06 + .2 * Math.sin(Math.PI * (j + 1) / N);
      a = [0, k * Math.PI / 2 + Math.PI / 4, 0];
      bow.push(quad.apply(null, [[A[0], A[1] + h, -wa], [B[0], B[1] + h, -wb], [B[0], B[1] + h, wb], [A[0], A[1] + h, wa]]
        .map(function (v) { return rot(v, a); }).concat([GOLD])));
    }
    P.push({ pos: [0, H, 0], off: [0, 0, 0], lid: 1, q: lid, bow: bow });
    P.forEach(function (p) { p.r = [0, 0, 0]; });
    return P;
  }

  /* ---------- sound (only if the visitor turned sound on) ---------- */
  function Sound() {
    var ac = null, out = null;
    function noise(t, dur, freq, vol, type, to) {
      var n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * dur | 0, ac.sampleRate), d = b.getChannelData(0), i;
      for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      var f = ac.createBiquadFilter(), g = ac.createGain();
      f.type = type || 'lowpass'; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      n.buffer = b; n.connect(f); f.connect(g); g.connect(out); n.start(t);
    }
    function tone(t, f0, f1, dur, vol, type) {
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .05);
    }
    this.set = function (v) {
      try {
        if (v && !ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.connect(ac.destination); }
        if (ac) { ac.resume(); out.gain.value = v ? .8 : 0; }
      } catch (e) { ac = null; }
    };
    this.fx = function (n) {
      if (!ac || ac.state !== 'running') return;
      var t = ac.currentTime;
      if (n === 'thud') { tone(t, 150, 50, .25, .6); noise(t, .12, 700, .3); }
      if (n === 'knock') noise(t, .06, 900, .22, 'bandpass');
      if (n === 'boom') {
        tone(t, 130, 26, 1.5, 1); tone(t, 65, 30, 1.9, .7, 'triangle'); noise(t, 1.6, 2600, .9, 'lowpass', 80);
        [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) { tone(t + .3 + i * .09, f, f, 1.3, .13, 'triangle'); });
      }
      if (n === 'pop') { noise(t, .5, 1800, .16, 'lowpass', 200); }
    };
    this.close = function () { if (ac) { var a = ac; ac = null; setTimeout(function () { a.close(); }, 100); } };
  }

  /* ---------- Chinese New Year pieces ---------- */
  function lantern(side, ch) {
    return '<div class="g-lan ' + side + '" aria-hidden="true"><svg viewBox="0 0 100 200"><defs><radialGradient id="gl' + side + '" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#ff8a4a"/><stop offset=".45" stop-color="#e3161c"/><stop offset="1" stop-color="#8e0509"/></radialGradient></defs>' +
      '<path d="M50 0V42M50 139V152" stroke="#f2c14e" stroke-width="2"/><ellipse cx="50" cy="91" rx="47" ry="43" fill="url(#gl' + side + ')"/>' +
      '<path d="M50 48C26 58 26 124 50 134M50 48C74 58 74 124 50 134M50 48C8 62 8 120 50 134M50 48C92 62 92 120 50 134" fill="none" stroke="#ffcd6e" stroke-opacity=".55" stroke-width="1.5"/>' +
      '<path d="M34 41h32v9H34zM34 131h32v9H34z" fill="#f2c14e"/><text x="50" y="102" text-anchor="middle" font-family="Noto Serif SC,Songti SC,SimSun,Microsoft YaHei,serif" font-weight="900" font-size="32" fill="#ffd36b">' + ch + '</text>' +
      '<circle cx="50" cy="154" r="4" fill="#f2c14e"/><path d="M44 158L42 194M47 158L46 198M50 158V200M53 158L54 198M56 158L58 194" stroke="#e3161c" stroke-width="2.2" stroke-linecap="round"/></svg></div>';
  }
  var PLATE = '<div class="g-plate"><div class="g-paper"><img src="' + LOGO + '" alt="ASSURICH Robotics" width="630" height="292"></div><i class="g-rod"></i><i class="g-rod"></i></div>';

  /* ---------- the show ---------- */
  function play(onReveal, soundOn) {
    var el = document.createElement('div'); el.id = 'gift';
    el.innerHTML = '<div class="g-bg"></div><canvas aria-hidden="true"></canvas><div class="g-flash"></div>' +
      (CNY ? lantern('l', '福') + lantern('r', '春') : '') +
      '<div class="g-txt" role="status">' + (CNY ? PLATE : '') + '<div class="g-s"></div><div class="g-t"></div><div class="g-s2"></div></div>' +
      '<button class="g-snd" type="button" aria-label="Toggle sound"></button><button class="g-skip" type="button">SKIP ›</button>';
    var q = function (s) { return el.querySelector(s); };
    q('.g-t').textContent = TITLE; q('.g-s').textContent = SUB; q('.g-s2').textContent = SUB2;
    document.body.appendChild(el);
    var cv = q('canvas'), c = cv.getContext('2d'), flash = q('.g-flash'), txt = q('.g-txt'), sndB = q('.g-snd');
    var snd = new Sound(), W, H, U, cx, cy, mob;
    function label() { sndB.textContent = soundOn ? '🔊 SOUND' : '🔇 SOUND'; }
    snd.set(!!soundOn); label();

    function size() {
      var d = Math.min(devicePixelRatio || 1, 1.75);
      W = innerWidth; H = innerHeight; mob = W < 900;
      cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      U = Math.min(W * .2, H * .165); cx = W / 2; cy = H * (CNY ? .46 : .7); /* cy = floor of the box */
    }
    size(); addEventListener('resize', size);

    /* soft round glow, drawn once and reused */
    var glow = document.createElement('canvas'); glow.width = glow.height = 128;
    (function () { var g = glow.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, 'rgba(255,250,225,1)'); r.addColorStop(.25, 'rgba(255,214,110,.6)'); r.addColorStop(1, 'rgba(255,170,40,0)');
      g.fillStyle = r; g.fillRect(0, 0, 128, 128); })();
    function drawGlow(x, y, r, a) { if (a <= 0 || r <= 0) return; c.globalAlpha = Math.min(1, a); c.drawImage(glow, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; }

    var pieces = buildBox(), PITCH = .42, CAM = 8;
    function proj(p) { /* world -> screen */
      var s = Math.sin(PITCH), k = Math.cos(PITCH), y = p[1] * k - p[2] * s, z = p[1] * s + p[2] * k, f = CAM / Math.max(1.2, CAM - z);
      return [cx + p[0] * U * f, cy - y * U * f, z];
    }
    function path(v) { c.beginPath(); c.moveTo(v[0][0], v[0][1]); for (var i = 1; i < v.length; i++) c.lineTo(v[i][0], v[i][1]); c.closePath(); }
    function drawQuad(f) {
      var v = f.s, n = f.n, light = cl(.5 + .62 * (n[0] * -.35 + n[1] * .62 + n[2] * .7), .34, 1.22), gold = f.col === GOLD;
      var g = c.createLinearGradient(v[3][0], v[3][1], v[0][0], v[0][1]);
      g.addColorStop(0, rgb(f.col, light * (gold ? 1.12 : 1.16))); g.addColorStop(1, rgb(f.col, light * (gold ? .9 : .66)));
      path(v); c.fillStyle = g; c.fill(); c.lineWidth = .8; c.strokeStyle = g; c.stroke();
      if (!f.trim) return;
      var at = function (a, b) { return proj(lerp3(lerp3(f.w[0], f.w[1], a), lerp3(f.w[3], f.w[2], a), b)); };
      var band = function (a0, a1, b0, b1) {
        var b = [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)], h = c.createLinearGradient(b[0][0], b[0][1], b[2][0], b[2][1]);
        h.addColorStop(0, rgb([222, 140, 20], light)); h.addColorStop(.45, rgb([255, 236, 150], light * 1.05)); h.addColorStop(1, rgb([236, 158, 28], light));
        path(b); c.fillStyle = h; c.fill();
      };
      if (f.trim === 'wall') { /* gold dots */
        c.fillStyle = rgb([255, 205, 90], light * .9);
        [[.14, .2], [.27, .5], [.14, .8], [.73, .2], [.86, .5], [.73, .8]].forEach(function (d) {
          var o = at(d[0], d[1]), e = at(d[0] + .035, d[1]), h = at(d[0], d[1] + .046);
          c.beginPath(); c.ellipse(o[0], o[1], Math.max(.5, Math.hypot(e[0] - o[0], e[1] - o[1])), Math.max(.5, Math.hypot(h[0] - o[0], h[1] - o[1])), Math.atan2(e[1] - o[1], e[0] - o[0]), 0, 7); c.fill();
        });
      }
      band(.4, .6, 0, 1); if (f.trim === 'top') band(0, 1, .4, .6);
    }
    function faces(p, qs, body) { /* piece -> world quads with normals */
      return qs.map(function (f) {
        var w = f.p.map(function (v) {
          var r = rot(v, p.r); r = [r[0] + p.off[0], r[1] + p.off[1], r[2] + p.off[2]];
          if (p.pre) r = rot(r, [0, p.pre, 0]);
          r = [r[0] + p.pos[0], r[1] + p.pos[1], r[2] + p.pos[2]];
          r = rot(r, body.r); return [r[0] * body.sx, r[1] * body.sy + body.y, r[2] * body.sx];
        });
        var a = w[0], b = w[1], d = w[3], e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], g = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
        var n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]], l = Math.hypot(n[0], n[1], n[2]) || 1;
        n = n.map(function (x) { return x / l; });
        var s = w.map(proj), area = (s[1][0] - s[0][0]) * (s[3][1] - s[0][1]) - (s[1][1] - s[0][1]) * (s[3][0] - s[0][0]);
        var back = area > 0; if (back) n = n.map(function (x) { return -x; });
        return { w: w, s: s, n: n, col: f.col, trim: back ? null : f.trim, back: back, z: (s[0][2] + s[1][2] + s[2][2] + s[3][2]) / 4 };
      });
    }
    function byZ(a, b) { return a.z - b.z; }

    var body = { r: [0, 0, 0], y: 6, sx: 1, sy: 1 }, conf = [], sparks = [], rings = [], motes = [];
    function drawBox(t, blown) {
      var L = pieces[4], walls = [];
      pieces.forEach(function (p) { if (p.wall) walls = walls.concat(faces(p, p.q, body)); });
      walls.sort(byZ);
      var open = L.pos[1] - 1.5;
      if (!blown) { /* inside of the box glows once the lid is up */
        if (open > .1) { walls.filter(function (f) { return f.back; }).forEach(drawQuad);
          var mo = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(function (v) { var w = rot([v[0], 1.4, v[1]], body.r); return proj([w[0] * body.sx, w[1] * body.sy + body.y, w[2] * body.sx]); });
          path(mo); c.fillStyle = '#ffe9a0'; c.fill(); }
        walls = walls.filter(function (f) { return !f.back; });
      }
      walls.forEach(drawQuad);
      if (!blown && open > .001) { /* light escaping under the lid */
        var m = proj([0, 1.55 * body.sy + body.y, 0]);
        c.save(); c.globalCompositeOperation = 'lighter'; c.translate(m[0], m[1]); c.scale(1, .42);
        drawGlow(0, 0, U * (2 + open * 3), .5 + open); c.restore();
      }
      var lf = faces(L, L.q, body).filter(function (f) { return !f.back; }).sort(byZ), bf = faces(L, L.bow, body).sort(byZ);
      var up = rot(rot([0, 1, 0], L.r), body.r), flip = up[1] * Math.sin(PITCH) + up[2] * Math.cos(PITCH) < 0;
      (flip ? bf.concat(lf) : lf.concat(bf)).forEach(drawQuad);
    }
    function rays(x, y, len, a, t, up) { /* turning god rays */
      if (a <= 0) return;
      c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y);
      var g = c.createRadialGradient(0, 0, 0, 0, 0, len);
      g.addColorStop(0, 'rgba(255,226,140,' + .5 * a + ')'); g.addColorStop(1, 'rgba(255,190,70,0)'); c.fillStyle = g;
      for (var i = 0, n = 16; i < n; i++) {
        var an = up ? -Math.PI + Math.PI * (i + .5) / n + Math.sin(t * 2 + i) * .05 : i / n * 6.283 + t * .16, w = .045 + .035 * Math.sin(i * 2.4 + t * 1.6);
        c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(an - w) * len, Math.sin(an - w) * len); c.lineTo(Math.cos(an + w) * len, Math.sin(an + w) * len); c.fill();
      }
      c.restore();
    }
    function firework(x, y, big) {
      var col = pick(FW), n = big ? 90 : mob ? 36 : 60, s = Math.min(W, H) * (big ? 1.1 : R(.42, .7));
      for (var i = 0; i < n; i++) { var a = i / n * 6.283 + R(-.05, .05), v = s * (i % 3 ? R(.85, 1) : R(.3, .7));
        sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: R(.9, 1.6), col: i % 3 ? col : '255,244,210', w: big ? 2.6 : 2 }); }
      rings.push({ x: x, y: y, t: 0, r: s * .22, a: .35 });
    }
    function boom() {
      var o = proj([0, 1, 0]), S = Math.min(1.35, Math.max(W, H) / 900) * 900, n = mob ? 230 : 460, i, a, v;
      for (i = 0; i < n; i++) {
        a = -Math.PI / 2 + R(-1, 1) * (i % 4 ? 1.25 : 3.1); v = S * R(.45, 2.1);
        conf.push({ x: o[0], y: o[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: R(5, 11), h: R(7, 16), r: R(0, 6), vr: R(-8, 8),
          f: R(0, 6), vf: R(5, 14), col: pick(CONF), sway: R(0, 6), grow: i % 9 ? 0 : R(.5, 1.6), k: 1, round: i % 5 === 0, delay: 0 });
      }
      for (i = 0; i < (mob ? 8 : 16); i++) { /* paper streamers */
        a = -Math.PI / 2 + R(-1.1, 1.1); v = S * R(.9, 1.9);
        conf.push({ x: o[0], y: o[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, tail: [], col: pick(CONF), w: R(3, 6), sway: R(0, 6), f: 0, vf: 0, r: 0, vr: 0, k: 1, grow: 0 });
      }
      firework(o[0], o[1], true); firework(o[0], o[1], true);
      rings.push({ x: o[0], y: o[1], t: 0, r: Math.max(W, H) * .8, a: 1 }, { x: o[0], y: o[1], t: -.12, r: Math.max(W, H) * .55, a: .7 });
      if (!CNY) pieces.forEach(function (p) { /* walls and lid fly apart */
        if (p.wall) { var d = rot([0, 0, 1], [0, p.pre + body.r[1], 0]); /* undone below: body turn is baked into pre */
          p.pre += body.r[1]; p.v = [d[0] * 5.5, R(3, 5), d[2] * 4]; p.vr = [R(3, 7), R(-2, 2), R(-3, 3)]; }
        else { p.r[1] += body.r[1]; p.v = [R(.6, 1.4), 12.5, .5]; p.vr = [R(3, 5), 3, R(-2.5, -1.5)]; }
      });
      body.r = [0, 0, 0]; body.sx = body.sy = 1; body.y = 0;
      flash.animate([{ opacity: .95 }, { opacity: 0 }], { duration: 650, easing: 'ease-out' });
      txt.classList.add('in'); snd.fx('boom');
    }

    var born = performance.now(), boomAt = 0, t = 0, last = 0, landed = 0, blown = 0, out = 0, outT = 0, nextFW = T_BOOM + .55, nextKnock = T_SHAKE, dead = 0;
    function reveal() { /* hand over to the page; confetti keeps falling on top of it */
      if (out) return; out = 1; el.classList.add('out');
      try { onReveal && onReveal(); } catch (e) { setTimeout(function () { throw e; }); }
    }
    function kill() { if (dead) return; dead = 1; reveal(); removeEventListener('resize', size); removeEventListener('keydown', key, true); snd.close(); el.remove(); }
    function skip() { /* before the bang: jump straight to it, so everyone sees it. After it: enter the site */
      if (out || performance.now() - born < 700) return; /* ignore a double click left over from the intro's SKIP */
      if (!blown) { t = T_BOOM; return; }
      if (performance.now() - boomAt < 1200) return; /* same for a double click on the box */
      snd.set(false); conf.length = Math.min(conf.length, 160); reveal();
    }
    function key(e) { if (e.key === 'Escape' || e.key === 'Enter') { if (!out) { e.preventDefault(); skip(); } } }
    addEventListener('keydown', key, true);
    el.addEventListener('click', skip);
    sndB.addEventListener('click', function (e) { e.stopPropagation(); soundOn = !soundOn; snd.set(soundOn); label(); });

    function step(dt) {
      t += dt;
      if (!blown && CNY) {
        if (Math.random() < .8) { var ma = R(0, 6.283), md = R(1.8, 4.2) * U; motes.push({ a: ma, d: md, d0: md }); }
        if (t >= T_BOOM) { blown = 1; boomAt = performance.now(); boom(); }
      } else if (!blown) {
        var L = pieces[4], s = cl((t - T_SHAKE) / (T_BOOM - T_SHAKE), 0, 1), k = cl(t / T_LAND, 0, 1);
        body.y = t < T_LAND ? 5.5 * (1 - k * k) : Math.abs(Math.sin((t - T_LAND) * 10)) * .34 * Math.exp(-(t - T_LAND) * 7);
        var sq = t > T_LAND ? .2 * Math.exp(-(t - T_LAND) * 8) * Math.cos((t - T_LAND) * 20) : -.08 * k;
        if (t >= T_LAND && !landed) { landed = 1; snd.fx('thud'); }
        body.r[1] = .62 - 2.4 * Math.pow(1 - cl(t / (T_LAND + .25), 0, 1), 2);
        if (s > 0) { /* shake harder and harder, swell just before it bursts */
          var amp = s * s, lift = Math.pow(cl((t - T_OPEN) / (T_BOOM - T_OPEN), 0, 1), 1.6); /* lift: lid opens, light pours out */
          body.r[2] = Math.sin(t * 38) * .1 * amp; body.r[1] += Math.sin(t * 27) * .07 * amp;
          body.y += Math.abs(Math.sin(t * 19)) * .2 * amp; sq += Math.sin(t * 19) * .05 * amp;
          L.pos[1] = 1.5 + Math.abs(Math.sin(t * 23)) * .16 * amp + lift * 1.05;
          L.r[0] = Math.sin(t * 31) * .09 * amp - lift * .5; L.r[2] = Math.cos(t * 26) * .08 * amp;
          var sw = 1 + .14 * Math.pow(s, 6); body.sx = (1 + sq * .6) * sw; body.sy = (1 - sq) * sw;
          if (t > nextKnock) { snd.fx('knock'); nextKnock = t + .3 - .2 * s; }
          if (Math.random() < .3 + s) { var a = R(0, 6.283), d = R(1.8, 4.2) * U; motes.push({ a: a, d: d, d0: d }); }
        } else { body.sx = 1 + sq * .6; body.sy = 1 - sq; }
        if (t >= T_BOOM) { blown = 1; boomAt = performance.now(); boom(); }
      } else {
        if (!CNY) pieces.forEach(function (p) { p.v[1] -= 11 * dt; for (var i = 0; i < 3; i++) { p.pos[i] += p.v[i] * dt; p.r[i] += p.vr[i] * dt; } });
        if (!out && t > nextFW && t < T_END - .5) { nextFW = t + R(.22, .5); firework(R(.08, .92) * W, R(.08, .5) * H); snd.fx('pop'); }
      }
      motes = motes.filter(function (m) { m.d -= (U * 2 + (m.d0 - m.d) * 5) * dt; return m.d > U * .3 && !blown; });
      var dr = Math.exp(-2.3 * dt), ds = Math.exp(-2.1 * dt);
      conf = conf.filter(function (p) {
        p.vx *= dr; p.vy = p.vy * dr + (p.tail ? 330 : 270) * dt; p.sway += dt * 3; p.f += p.vf * dt; p.r += p.vr * dt * .5; p.k += p.grow * dt * .9;
        p.x += (p.vx + Math.sin(p.sway) * 34) * dt; p.y += p.vy * dt;
        if (p.tail) { p.tail.unshift([p.x + Math.sin(t * 16 + p.sway) * 7, p.y]); if (p.tail.length > 26) p.tail.pop(); }
        return p.y < H + 60;
      });
      sparks = sparks.filter(function (p) { p.life += dt; p.px = p.x; p.py = p.y; p.vx *= ds; p.vy = p.vy * ds + 90 * dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.life < p.max; });
      rings = rings.filter(function (r) { r.t += dt; return r.t < .9; });
      if (t > T_END) reveal();
      if (out) outT += dt;
    }
    function draw() {
      c.clearRect(0, 0, W, H); c.save();
      var q2 = blown ? Math.exp(-(t - T_BOOM) * 4.5) * 26 : 0; if (q2 > .3) c.translate(R(-q2, q2), R(-q2, q2)); /* camera shake */
      var fade = 1 - cl(outT / .8, 0, 1), s = cl((t - T_SHAKE) / (T_BOOM - T_SHAKE), 0, 1), o = proj([0, 1, 0]), i, p, a;
      if (!blown && CNY) {
        rays(cx, cy, U * (1 + s * 5), s * .8, t, false);
        c.globalCompositeOperation = 'lighter'; drawGlow(cx, cy, U * (1 + s * 2.5), .2 + s * .8);
        motes.forEach(function (m) { drawGlow(cx + Math.cos(m.a) * m.d, cy + Math.sin(m.a) * m.d, U * .09, cl((m.d0 - m.d) / U, 0, 1)); });
        c.globalCompositeOperation = 'source-over';
      } else if (!blown) {
        c.save(); c.translate(cx, cy + U * .08); c.scale(1, .42);
        var sh = c.createRadialGradient(0, 0, U * .9, 0, 0, U * 2.3); sh.addColorStop(0, 'rgba(0,0,10,' + .7 * cl(1 - body.y / 5, 0, 1) + ')'); sh.addColorStop(1, 'rgba(0,0,10,0)');
        c.fillStyle = sh; c.beginPath(); c.arc(0, 0, U * 2.3, 0, 7); c.fill(); c.restore();
        c.globalCompositeOperation = 'lighter'; drawGlow(cx, cy - U * .8, U * (3 + s * 2), .16 + s * .5);
        motes.forEach(function (m) { drawGlow(cx + Math.cos(m.a) * m.d, cy - U * .9 + Math.sin(m.a) * m.d, U * .09, cl((m.d0 - m.d) / U, 0, 1)); });
        c.globalCompositeOperation = 'source-over';
        rays(o[0], o[1] - U * .5, U * (2 + s * 5), s * s, t, true);
        drawBox(t, 0);
      } else {
        var b = t - T_BOOM;
        c.globalAlpha = fade;
        rays(W / 2, H * .44, Math.max(W, H) * .75, cl(b * 2, 0, 1) * .5 * fade, t, false);
        c.globalCompositeOperation = 'lighter'; drawGlow(o[0], o[1], Math.max(W, H) * (.35 + b * .5), 1 - b * 1.1); c.globalCompositeOperation = 'source-over';
        if (b < 2.6 && !CNY) { c.globalAlpha = fade; drawBox(t, 1); }
      }
      c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      rings.forEach(function (r) { if (r.t < 0) return; var k = r.t / .9, e = 1 - Math.pow(1 - k, 3);
        c.globalAlpha = r.a * (1 - k) * fade; c.strokeStyle = '#ffe9ad'; c.lineWidth = 1 + 16 * (1 - k) * r.a; c.beginPath(); c.arc(r.x, r.y, r.r * e, 0, 7); c.stroke(); });
      for (i = 0; i < sparks.length; i++) { p = sparks[i]; a = 1 - p.life / p.max;
        c.globalAlpha = a * fade; c.strokeStyle = 'rgb(' + p.col + ')'; c.lineWidth = p.w * (.4 + a); c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .06, p.y - p.vy * .06); c.stroke(); }
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1 - cl((outT - 2) / 1.6, 0, 1);
      for (i = 0; i < conf.length; i++) { p = conf[i]; c.fillStyle = c.strokeStyle = p.col;
        if (p.tail) { if (p.tail.length > 2) { c.lineWidth = p.w; c.lineJoin = 'round'; c.beginPath(); c.moveTo(p.tail[0][0], p.tail[0][1]); for (var j = 1; j < p.tail.length; j++) c.lineTo(p.tail[j][0], p.tail[j][1]); c.stroke(); } continue; }
        c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(p.k, p.k * Math.cos(p.f));
        if (p.round) { c.beginPath(); c.arc(0, 0, p.w * .55, 0, 7); c.fill(); } else c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        c.restore(); }
      c.restore(); c.globalAlpha = 1;
    }
    setTimeout(kill, 25000); /* never leave the page covered, whatever happens */
    requestAnimationFrame(function loop(ts) {
      if (dead) return;
      var dt = last ? Math.min(.3, (ts - last) / 1000) : 0; last = ts;
      try { for (; dt > .04; dt -= .04) step(.04); step(dt); draw(); } /* small steps: slow devices drop frames, not speed */
      catch (e) { kill(); throw e; }
      if (outT > 3.6) return kill();
      requestAnimationFrame(loop);
    });
  }
})();
