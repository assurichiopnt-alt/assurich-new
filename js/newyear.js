/* ASSURICH · Happy New Year 2027 theme (Chinese style)
   red lanterns + fireworks + falling gold & plum blossoms + red/gold greeting box + small lanterns on the Marketplace building
   AVISION · newyear · Rev2
   Usage: <script src="js/newyear.js" defer></script>  (Classic and 3D Showroom)
   Auto on: 1 Jan – 20 Feb (New Year → Lantern Festival).  Force: ?cny=1 / ?cny=0.  Visitors can switch effects off (remembered). */
(function () {
  'use strict';
  if (window.__cny) return; window.__cny = 1;

  var qs = /[?&]cny=([01])/.exec(location.search);
  var now = new Date(), mo = now.getMonth(), da = now.getDate();
  var inSeason = mo === 0 || (mo === 1 && da <= 20);
  if (qs ? qs[1] === '0' : !inSeason) return;
  var YEAR = now.getFullYear();

  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fxOff = store.get('assurich-cny-off') === '1';
  var mobile = innerWidth < 900;
  var RED = '#d7141a', GOLD = '#ffcf5a';

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '#cny-cv{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9990}',
    /* lanterns */
    '.cny-lan{position:fixed;top:0;z-index:9989;pointer-events:none;transform-origin:50% 0;animation:cnySway 3.6s ease-in-out infinite;animation-delay:var(--dl)}',
    '.cny-lan svg,.cny-ml svg{stroke:none;stroke-width:0}',   /* Showroom has a global svg{18px;stroke} rule */
    '.cny-lan svg{display:block;overflow:visible;filter:drop-shadow(0 0 14px rgba(255,60,40,.55)) drop-shadow(0 6px 10px rgba(0,0,0,.35))}',
    '@keyframes cnySway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}',
    '.cny-lan .cny-glow{animation:cnyGlow 2.4s ease-in-out infinite}',
    '@keyframes cnyGlow{0%,100%{opacity:.55}50%{opacity:.95}}',
    /* mini lanterns on the building */
    '.cny-bld{position:absolute;pointer-events:none;z-index:3}',
    '.cny-ml{position:absolute;transform-origin:50% 0;animation:cnySway 3.2s ease-in-out infinite;animation-delay:var(--dl)}',
    '.cny-ml svg{display:block;filter:drop-shadow(0 0 6px rgba(255,70,40,.7)) drop-shadow(0 2px 3px rgba(0,0,0,.35))}',
    /* greeting box */
    '.co-msg.cny{background:linear-gradient(135deg,#b3070f,#7a0309 70%,#5e0207)!important;border:1.5px solid #e9b949!important;',
    ' box-shadow:0 0 0 3px rgba(122,3,9,.85),0 0 0 4.5px rgba(233,185,73,.8),0 16px 40px -12px rgba(200,20,20,.75)!important;overflow:visible!important;',
    ' padding-top:15px!important;padding-bottom:12px!important;top:calc(var(--top-row) + 24px)!important}',
    '.co-msg.cny:before,.co-msg.cny:after{content:"";position:absolute;width:18px;height:18px;border:2.5px solid #ffd36b;pointer-events:none}',
    '.co-msg.cny:before{left:5px;top:5px;border-right:0;border-bottom:0;border-radius:4px 0 0 0}',
    '.co-msg.cny:after{right:5px;bottom:5px;border-left:0;border-top:0;border-radius:0 0 4px 0}',
    '.co-msg.cny .co-msg-lb{color:#ffd36b!important;white-space:nowrap;padding-right:96px;letter-spacing:.08em}',
    '.co-msg.cny .co-msg-lb b{font-family:"Noto Serif SC","Songti SC","SimSun","Microsoft YaHei",serif;font-weight:900;letter-spacing:.12em;margin-right:6px;color:#ffe08a}',
    '.co-msg.cny .co-msg-tx{color:#fff!important}',
    '.co-msg.cny .co-msg-tx b{color:#ffd36b}',
    '.co-msg.cny .co-msg-ic{background:radial-gradient(circle at 35% 30%,#ffe9a6,#e0a22b 70%)!important;color:#a30a10!important;',
    ' font:900 21px/1 "Noto Serif SC","Songti SC","SimSun","Microsoft YaHei",serif!important;display:grid;place-items:center;transform:rotate(45deg);border-radius:6px!important}',
    '.co-msg.cny .co-msg-ic span{transform:rotate(-45deg)}',
    '.cny-tg{all:unset;cursor:pointer;position:absolute;right:14px;top:13px;z-index:9;font:600 10.5px/1 Inter,system-ui,sans-serif;color:#fff;padding:5px 8px;border-radius:999px;background:rgba(255,255,255,.16)}',
    '.cny-tg:hover{background:rgba(255,255,255,.3)}',
    /* pill (mobile / pages without the box) */
    '.cny-pill{position:fixed;left:50%;bottom:18px;transform:translate(-50%,calc(100% + 130px));z-index:9991;display:flex;align-items:center;gap:10px;padding:10px 10px 10px 16px;border-radius:999px;',
    ' background:linear-gradient(135deg,#c40c14,#7a0309);color:#fff;font:700 13px/1.2 Inter,system-ui,sans-serif;white-space:nowrap;border:1.5px solid #e9b949;',
    ' box-shadow:0 0 0 3px rgba(122,3,9,.8),0 10px 30px -8px rgba(179,18,27,.75);transition:transform .6s cubic-bezier(.2,.9,.3,1.2)}',
    '.cny-pill.on{transform:translate(-50%,0)}',
    '.cny-pill b{color:#ffd36b;font-weight:800}',
    '.cny-pill i{font-style:normal;font-family:"Noto Serif SC","Songti SC","SimSun","Microsoft YaHei",serif;font-weight:900;color:#ffe08a;letter-spacing:.08em}',
    '.cny-pill button{all:unset;cursor:pointer;font:600 11px/1 Inter,system-ui,sans-serif;padding:6px 9px;border-radius:999px;background:rgba(255,255,255,.16)}',
    '.cny-pill .x{width:22px;height:22px;padding:0;display:grid;place-items:center;font-size:14px}',
    '@media (max-width:900px){.cny-pill{bottom:96px;font-size:12px;padding:8px 6px 8px 12px;gap:7px}.cny-pill .t2{display:none}}'
  ].join('\n');
  document.head.appendChild(css);

  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------- hanging red lanterns ---------- */
  function lanternSVG(w, ch) {
    var h = w * 1.05, top = 14;
    return '<svg style="width:' + w + 'px;height:' + (h + 70) + 'px" viewBox="0 0 100 ' + (105 + 70) + '">' +
      '<defs><radialGradient id="lg" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#ff7a3c"/><stop offset=".45" stop-color="#e3161c"/><stop offset="1" stop-color="#8e0509"/></radialGradient></defs>' +
      '<line x1="50" y1="-400" x2="50" y2="' + top + '" stroke="#5a1a0c" stroke-width="1.6"/>' +
      '<rect x="34" y="' + top + '" width="32" height="9" rx="2" fill="#f2c14e" stroke="#a8741d" stroke-width="1"/>' +
      '<ellipse class="cny-glow" cx="50" cy="66" rx="60" ry="56" fill="rgba(255,90,40,.18)"/>' +
      '<ellipse cx="50" cy="66" rx="46" ry="42" fill="url(#lg)"/>' +
      '<path d="M50 24 C28 34 28 98 50 108 M50 24 C72 34 72 98 50 108 M50 24 C12 38 12 94 50 108 M50 24 C88 38 88 94 50 108" fill="none" stroke="rgba(255,205,110,.55)" stroke-width="1.6"/>' +
      '<text x="50" y="76" text-anchor="middle" font-family="Noto Serif SC,Songti SC,SimSun,Microsoft YaHei,serif" font-weight="900" font-size="30" fill="#ffd36b">' + ch + '</text>' +
      '<rect x="34" y="104" width="32" height="9" rx="2" fill="#f2c14e" stroke="#a8741d" stroke-width="1"/>' +
      '<line x1="50" y1="113" x2="50" y2="124" stroke="#f2c14e" stroke-width="2"/>' +
      '<circle cx="50" cy="127" r="4" fill="#f2c14e"/>' +
      '<path d="M44 130 L42 168 M47 130 L46 172 M50 130 L50 174 M53 130 L54 172 M56 130 L58 168" stroke="#e3161c" stroke-width="2.2" stroke-linecap="round"/>' +
      '</svg>';
  }
  function addLanterns() {
    document.querySelectorAll('.cny-lan').forEach(function (l) { l.remove(); });
    var set = mobile
      ? [{ x: 2, y: 64, w: 34, c: '福' }, { x: 98, y: 64, w: 34, c: '春' }]
      : [{ x: 1.8, y: 88, w: 48, c: '福' }, { x: 98.2, y: 88, w: 48, c: '福' }];   // outer edges only, clear of the title and badges
    set.forEach(function (L, i) {
      var d = document.createElement('div'); d.className = 'cny-lan'; d.setAttribute('aria-hidden', 'true');
      d.style.left = 'calc(' + L.x + 'vw - ' + (L.w / 2) + 'px)'; d.style.top = L.y + 'px';
      d.style.setProperty('--dl', (reduce ? 0 : -i * 0.9) + 's'); if (reduce) d.style.animation = 'none';
      d.innerHTML = lanternSVG(L.w, L.c);
      document.body.appendChild(d);
    });
  }

  /* ---------- marketplace building: small red lanterns hanging from the roof and canopy ---------- */
  // edges in % of building-marketplace.webp (1600×872): [start, end, how many lanterns]
  var BLD_LINES = [[[19, 10.6], [57, 2.4], 5], [[11, 53.8], [58, 52.3], 6], [[61, 1.4], [69, 2.2], 1]];
  function miniLantern(w) {
    return '<svg style="width:' + w + 'px;height:' + (w * 1.9) + 'px" viewBox="0 0 40 76">' +
      '<defs><radialGradient id="mlg" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#ff8a4a"/><stop offset=".5" stop-color="#e3161c"/><stop offset="1" stop-color="#8e0509"/></radialGradient></defs>' +
      '<line x1="20" y1="0" x2="20" y2="9" stroke="#5a1a0c" stroke-width="1.4"/>' +
      '<rect x="13" y="8" width="14" height="4" rx="1" fill="#f2c14e"/>' +
      '<ellipse cx="20" cy="28" rx="19" ry="17" fill="url(#mlg)"/>' +
      '<path d="M20 11 C11 15 11 41 20 45 M20 11 C29 15 29 41 20 45" fill="none" stroke="rgba(255,205,110,.6)" stroke-width="1.2"/>' +
      '<rect x="13" y="44" width="14" height="4" rx="1" fill="#f2c14e"/>' +
      '<path d="M17 49 L16 70 M20 49 L20 74 M23 49 L24 70" stroke="#e3161c" stroke-width="1.8" stroke-linecap="round"/></svg>';
  }
  function addBuilding() {
    var link = document.querySelector('.showroom-store-link'); if (!link) return;
    var img = link.querySelector('img'); if (!img || !img.offsetWidth) return;
    var old = link.querySelector('.cny-bld'); if (old) old.remove();
    if (getComputedStyle(link).position === 'static') link.style.position = 'relative';
    var box = document.createElement('div'); box.className = 'cny-bld'; box.setAttribute('aria-hidden', 'true');
    var w = img.offsetWidth, h = img.offsetHeight, k = 0, lw = Math.max(11, Math.round(w / 34));
    box.style.cssText = 'left:' + img.offsetLeft + 'px;top:' + img.offsetTop + 'px;width:' + w + 'px;height:' + h + 'px';
    BLD_LINES.forEach(function (L) {
      var x1 = L[0][0] * w / 100, y1 = L[0][1] * h / 100, x2 = L[1][0] * w / 100, y2 = L[1][1] * h / 100, n = L[2];
      for (var j = 0; j < n; j++) {
        var t = n === 1 ? 0.5 : j / (n - 1), d = document.createElement('div'); d.className = 'cny-ml';
        d.style.left = (x1 + (x2 - x1) * t - lw / 2) + 'px'; d.style.top = (y1 + (y2 - y1) * t) + 'px';
        d.style.setProperty('--dl', (reduce ? 0 : -(k % 5) * 0.7) + 's'); if (reduce) d.style.animation = 'none'; k++;
        d.innerHTML = miniLantern(lw); box.appendChild(d);
      }
    });
    link.appendChild(box);
  }

  /* ---------- greeting box ---------- */
  var msg, toggles = [];
  function festiveMsg() {
    msg = document.querySelector('.co-msg');
    if (!msg || getComputedStyle(msg).display === 'none') return false;
    msg.classList.add('cny');
    var lb = msg.querySelector('.co-msg-lb'), tx = msg.querySelector('.co-msg-tx'), ic = msg.querySelector('.co-msg-ic');
    if (ic) ic.innerHTML = '<span>福</span>';
    if (lb) lb.innerHTML = '<b>新年快乐</b> HAPPY NEW YEAR ' + YEAR;
    if (tx) tx.innerHTML = '<b>Wishing you prosperity, good health and success in ' + YEAR + '!</b> Thank you for your trust and partnership — we look forward to serving you this year.';
    if (!msg.querySelector('.cny-tg')) { var t = document.createElement('button'); t.type = 'button'; t.className = 'cny-tg'; msg.appendChild(t); bindToggle(t); }
    return true;
  }
  function pill() {
    if (store.get('assurich-cny-pill') === '1') return;
    var p = document.createElement('div'); p.className = 'cny-pill'; p.setAttribute('role', 'status');
    p.innerHTML = '<span>🧧 <i>新年快乐</i> <b>Happy New Year ' + YEAR + '</b><span class="t2"> from ASSURICH</span></span>' +
      '<button type="button" class="tg"></button><button type="button" class="x" aria-label="Close">×</button>';
    bindToggle(p.querySelector('.tg'));
    p.querySelector('.x').onclick = function () { p.classList.remove('on'); store.set('assurich-cny-pill', '1'); setTimeout(function () { p.remove(); }, 700); };
    document.body.appendChild(p);
    function show() {
      setTimeout(function () { p.classList.add('on'); }, 1600);
      setTimeout(function () { if (p.isConnected) p.classList.remove('on'); }, 16000);
    }
    // first visit: wait until the intro video and gift box are over
    if (document.getElementById('intro') && !document.body.classList.contains('intro-done')) addEventListener('introdone', show, { once: true });
    else show();
  }

  /* ---------- fireworks + falling gold flecks & plum blossoms ---------- */
  var cv, ctx, W, H, DPR, raf = 0, last = 0, parts = [], fall = [], nextBoom = 0, rockets = [], flashes = [];
  var FW = [['#ffd36b', '#fff1c2'], ['#ff3b2f', '#ffb199'], ['#ffb21f', '#ffe08a'], ['#ff5a8a', '#ffd0dc']];
  function size() { DPR = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
  function makeFall(top) {
    var petal = Math.random() < 0.45;
    return { x: rnd(0, W), y: top ? rnd(-H * 0.5, -10) : rnd(0, H), s: petal ? rnd(5, 9) : rnd(2.5, 5), petal: petal,
             vy: petal ? rnd(22, 40) : rnd(30, 60), sway: rnd(0.4, 1.2), amp: rnd(10, 30), ph: rnd(0, 6.28), rot: rnd(0, 6.28), vr: rnd(-1.5, 1.5),
             c: petal ? (Math.random() < 0.5 ? '#ff9fb8' : '#ffc2d1') : (Math.random() < 0.7 ? '#ffcf5a' : '#ff4a3a') };
  }
  function build() {
    fall = []; var n = reduce ? 0 : (mobile ? 45 : 90);
    for (var i = 0; i < n; i++) fall.push(makeFall(false));
  }
  function launch() {
    var x = rnd(W * 0.12, W * 0.88), ty = rnd(H * 0.1, H * (mobile ? 0.32 : 0.42));
    rockets.push({ x: x, y: H + 10, tx: x + rnd(-40, 40), ty: ty, t: 0, dur: rnd(0.9, 1.3), c: FW[Math.floor(Math.random() * FW.length)] });
  }
  function burst(x, y, c) {
    var n = mobile ? 60 : 96, sp = rnd(170, 270);
    flashes.push({ x: x, y: y, age: 0, c: c[0] });
    for (var i = 0; i < n; i++) {
      var a = (i / n) * 6.283 + rnd(-0.05, 0.05), v = sp * rnd(0.55, 1);
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(1.4, 2.2), age: 0, c: Math.random() < 0.75 ? c[0] : c[1], r: rnd(2, 3.4), px: x, py: y });
    }
  }
  function petalPath(s) {                                                 // simple 5-petal plum blossom
    ctx.beginPath();
    for (var i = 0; i < 5; i++) { var a = i * 1.2566; ctx.moveTo(0, 0); ctx.ellipse(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55, s * 0.5, s * 0.36, a, 0, 6.283); }
  }
  function tick(ts) {
    raf = requestAnimationFrame(tick);
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; var t = ts / 1000;
    ctx.clearRect(0, 0, W, H);
    if (!reduce && t > nextBoom) { launch(); if (Math.random() < 0.35) launch(); nextBoom = t + rnd(1.2, 2.6); }
    // rockets
    ctx.globalCompositeOperation = 'lighter';
    for (var r = rockets.length - 1; r >= 0; r--) {
      var R = rockets[r]; R.t += dt / R.dur; var e = 1 - Math.pow(1 - Math.min(1, R.t), 2);
      var rx = R.x + (R.tx - R.x) * e, ry = (H + 10) + (R.ty - H - 10) * e;
      ctx.globalAlpha = 0.9; ctx.fillStyle = R.c[1]; ctx.beginPath(); ctx.arc(rx, ry, 1.8, 0, 6.283); ctx.fill();
      ctx.globalAlpha = 0.35; ctx.fillRect(rx - 0.8, ry, 1.6, 18);
      if (R.t >= 1) { burst(rx, ry, R.c); rockets.splice(r, 1); }
    }
    for (var q = flashes.length - 1; q >= 0; q--) {                    // bright bloom where a shell bursts
      var F = flashes[q]; F.age += dt; if (F.age > 0.5) { flashes.splice(q, 1); continue; }
      var fa = 1 - F.age / 0.5, gr = ctx.createRadialGradient(F.x, F.y, 0, F.x, F.y, 90);
      gr.addColorStop(0, 'rgba(255,240,200,' + 0.55 * fa + ')'); gr.addColorStop(1, 'rgba(255,160,60,0)');
      ctx.globalAlpha = 1; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(F.x, F.y, 90, 0, 6.283); ctx.fill();
    }
    // sparks
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i]; p.age += dt; if (p.age > p.life) { parts.splice(i, 1); continue; }
      p.px = p.x; p.py = p.y;
      p.vx *= 0.985; p.vy = p.vy * 0.985 + 70 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      var k = 1 - p.age / p.life;
      ctx.globalAlpha = k * 0.5; ctx.strokeStyle = p.c; ctx.lineWidth = p.r * 0.9;          // short glowing trail
      ctx.beginPath(); ctx.moveTo(p.x - (p.x - p.px) * 4, p.y - (p.y - p.py) * 4); ctx.lineTo(p.x, p.y); ctx.stroke();
      ctx.globalAlpha = k * (0.6 + 0.4 * Math.sin(p.age * 30 + i)); ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.6 + k * 0.6), 0, 6.283); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    // falling gold flecks + plum blossoms
    for (var j = 0; j < fall.length; j++) {
      var f = fall[j]; f.y += f.vy * dt; f.x += Math.cos(t * f.sway + f.ph) * f.amp * f.sway * dt; f.rot += f.vr * dt;
      if (f.y > H + 12) { fall[j] = f = makeFall(true); f.y = -12; }
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.globalAlpha = 0.85; ctx.fillStyle = f.c;
      if (f.petal) { petalPath(f.s); ctx.fill(); ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.arc(0, 0, f.s * 0.16, 0, 6.283); ctx.fill(); }
      else { ctx.fillRect(-f.s / 2, -f.s * 0.3, f.s, f.s * 0.6); }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  function start() { if (cv) return; cv = document.createElement('canvas'); cv.id = 'cny-cv'; cv.setAttribute('aria-hidden', 'true'); ctx = cv.getContext('2d'); document.body.appendChild(cv); size(); build(); last = 0; nextBoom = 0; raf = requestAnimationFrame(tick); }
  function stop() { cancelAnimationFrame(raf); raf = 0; parts = []; rockets = []; flashes = []; if (cv) { cv.remove(); cv = null; } }
  function label() { toggles.forEach(function (b) { b.textContent = cv ? '✨ Effects off' : '✨ Effects on'; }); }
  function bindToggle(b) { toggles.push(b); b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); if (cv) { stop(); store.set('assurich-cny-off', '1'); } else { start(); store.set('assurich-cny-off', '0'); } label(); }; label(); }

  var rt;
  addEventListener('resize', function () {
    clearTimeout(rt); rt = setTimeout(function () { mobile = innerWidth < 900; if (cv) { size(); build(); } addLanterns(); addBuilding(); }, 250);
  });
  document.addEventListener('visibilitychange', function () {
    if (!cv) return;
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
  });

  function init() {
    addLanterns(); addBuilding();
    if (!fxOff) start();
    if (!festiveMsg()) pill();
    setTimeout(addBuilding, 2500);
    label();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
