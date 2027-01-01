/* ASSURICH · Christmas theme
   snow + twinkling stars + snow caps on boxes + festive announcement with bright blinking bulbs + header lights
   AVISION · christmas · Rev8
   Usage: <script src="js/christmas.js" defer></script>  (Classic and 3D Showroom)
   Auto on: 1 – 31 Dec.  Force: ?xmas=1 / ?xmas=0.  Visitors can switch snow off (remembered). */
(function () {
  'use strict';
  if (window.__xmas) return; window.__xmas = 1;

  var qs = /[?&]xmas=([01])/.exec(location.search);
  var now = new Date(), mo = now.getMonth(), da = now.getDate();
  var inSeason = mo === 11;                      // December only (New Year theme takes over on 1 Jan)
  if (qs ? qs[1] === '0' : !inSeason) return;

  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var snowOff = store.get('assurich-xmas-off') === '1';
  var mobile = innerWidth < 900;
  var COLS = ['#ff2d2d', '#ffd21f', '#22e06b', '#2fa8ff', '#ff5fd2'];

  /* boxes where falling snow piles up (like snow settling on a ledge) */
  var PILE_SEL = ['.co-msg', '#showcaseInfo', '.slide.poster'];

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '#xmas-cv{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9990}',

    /* bulbs (header string + frame around the greeting) */
    '.xmas-b{position:absolute;width:9px;height:13px;margin:-6px 0 0 -4.5px;border-radius:50% 50% 45% 45%;background:var(--c);',
    ' box-shadow:0 0 6px 2px var(--c),0 0 16px 4px color-mix(in srgb,var(--c) 55%,transparent);animation:xmasBlink 1.2s steps(1,end) infinite;animation-delay:var(--dl);pointer-events:none}',
    '.xmas-b:before{content:"";position:absolute;top:-3px;left:2px;width:5px;height:4px;background:#2c3550;border-radius:1px}',
    '@keyframes xmasBlink{0%{opacity:1;filter:brightness(1.25)}50%{opacity:.22;filter:brightness(.55);box-shadow:none}}',
    '.xmas-lights{position:absolute;left:0;right:0;bottom:-16px;height:24px;pointer-events:none;z-index:5}',
    '.xmas-lights svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}',
    '.xmas-frame{position:absolute;inset:-11px;pointer-events:none;z-index:8}',
    '.xmas-frame svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}',


    '.xmas-bld{position:absolute;pointer-events:none;z-index:3}',
    '.xmas-bld svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}',
    '.xmas-bld .xmas-b{width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%}',
    '.xmas-bld .xmas-b:before{display:none}',
    '.xmas-bank{position:absolute;left:0;right:0;bottom:0;height:13%;pointer-events:none;z-index:2}',
    '.xmas-bank svg{width:100%;height:100%;display:block}',

    /* festive announcement box */
    '.co-msg.xmas{background:linear-gradient(135deg,rgba(150,10,20,.92),rgba(95,6,14,.92))!important;border-color:rgba(255,215,106,.75)!important;',
    ' box-shadow:0 0 0 1px rgba(255,215,106,.35) inset,0 14px 40px -12px rgba(200,20,30,.7)!important;overflow:visible!important}',
    '.co-msg.xmas .co-msg-lb{color:#ffd76a!important;display:flex;align-items:center;gap:8px;white-space:nowrap}',
    '.co-msg.xmas .co-msg-tx{color:#fff!important}',
    '.co-msg.xmas{padding-top:16px!important;padding-bottom:12px!important;top:calc(var(--top-row) + 30px)!important}',
    '.co-msg.xmas .co-msg-lb{padding-right:86px}',
    '.co-msg.xmas .xmas-tg{position:absolute;right:14px;top:14px;z-index:9}',
    '.co-msg.xmas .co-msg-tx b{color:#ffd76a}',
    '.co-msg.xmas .co-msg-ic{background:#ffd76a!important;color:#9a0f17!important;font-size:22px;display:grid;place-items:center}',
    '.xmas-tg{all:unset;cursor:pointer;margin-left:auto;font:600 10.5px/1 Inter,system-ui,sans-serif;letter-spacing:.02em;text-transform:none;color:#fff;padding:5px 8px;border-radius:999px;background:rgba(255,255,255,.16)}',
    '.xmas-tg:hover{background:rgba(255,255,255,.3)}',

    /* greeting pill (mobile + pages without the announcement box) */
    '.xmas-pill{position:fixed;left:50%;bottom:18px;transform:translate(-50%,160%);z-index:9991;display:flex;align-items:center;gap:10px;padding:10px 10px 10px 16px;border-radius:999px;',
    ' background:linear-gradient(135deg,#c0141e,#7d0c12);color:#fff;font:700 13px/1.2 Inter,system-ui,sans-serif;white-space:nowrap;',
    ' border:1px solid rgba(255,215,106,.7);box-shadow:0 10px 30px -8px rgba(179,18,27,.75);transition:transform .6s cubic-bezier(.2,.9,.3,1.2)}',
    '.xmas-pill.on{transform:translate(-50%,0)}',
    '.xmas-pill b{color:#ffd76a;font-weight:800}',
    '.xmas-pill button{all:unset;cursor:pointer;font:600 11px/1 Inter,system-ui,sans-serif;padding:6px 9px;border-radius:999px;background:rgba(255,255,255,.16)}',
    '.xmas-pill .x{width:22px;height:22px;padding:0;display:grid;place-items:center;font-size:14px}',
    '@media (max-width:900px){.xmas-pill{bottom:96px;font-size:12px;padding:8px 6px 8px 12px;gap:7px}.xmas-pill .t2{display:none}}'
  ].join('\n');
  document.head.appendChild(css);

  /* ---------- helpers ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function bulb(x, y, i) {
    var b = document.createElement('i'); b.className = 'xmas-b';
    b.style.left = x + 'px'; b.style.top = y + 'px';
    b.style.setProperty('--c', COLS[i % COLS.length]);
    b.style.setProperty('--dl', (reduce ? 0 : (i % 2) * 0.6) + 's');       // chase: odd/even alternate
    if (reduce) b.style.animation = 'none';
    return b;
  }

  /* ---------- bulb frame around a box ---------- */
  function frame(el, gap) {
    var old = el.querySelector(':scope > .xmas-frame'); if (old) old.remove();
    var f = document.createElement('div'); f.className = 'xmas-frame'; f.setAttribute('aria-hidden', 'true');
    var w = el.offsetWidth + 22, h = el.offsetHeight + 22, R = 14, step = gap || 22;
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), rect = document.createElementNS(ns, 'rect');
    rect.setAttribute('x', 0); rect.setAttribute('y', 0); rect.setAttribute('width', w); rect.setAttribute('height', h); rect.setAttribute('rx', R);
    rect.setAttribute('fill', 'none'); rect.setAttribute('stroke', 'rgba(30,60,40,.9)'); rect.setAttribute('stroke-width', '1.5');
    svg.appendChild(rect); f.appendChild(svg);
    var per = 2 * (w + h), n = Math.max(8, Math.round(per / step)), k = 0;
    for (var i = 0; i < n; i++) {
      var d = i * per / n, x, y;
      if (d < w) { x = d; y = 0; } else if (d < w + h) { x = w; y = d - w; } else if (d < 2 * w + h) { x = w - (d - w - h); y = h; } else { x = 0; y = h - (d - 2 * w - h); }
      if ((x < R / 2 || x > w - R / 2) && (y < R / 2 || y > h - R / 2)) continue;   // skip the rounded corners
      f.appendChild(bulb(x, y, k++));
    }
    el.appendChild(f);
  }

  /* ---------- header light string ---------- */
  function addLights() {
    if (document.querySelector('.xmas-lights')) return;
    var h = document.querySelector('.ah-header, header');
    var top = !h || h.getBoundingClientRect().height < 20;
    if (top) h = document.body; else if (getComputedStyle(h).position === 'static') h.style.position = 'relative';
    var box = document.createElement('div'); box.className = 'xmas-lights'; box.setAttribute('aria-hidden', 'true');
    box.style.cssText = 'position:absolute;top:-4px;bottom:auto;z-index:60';   // hang along the very top edge (never over content below the header)
    h.appendChild(box);
    var W = box.offsetWidth || innerWidth, step = mobile ? 30 : 38, sag = 7, n = Math.round(W / step);
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path'), dd = 'M0 2';
    for (var s = 0; s < n; s++) dd += ' Q' + (s * step + step / 2) + ' ' + (2 + sag * 2) + ' ' + ((s + 1) * step) + ' 2';
    path.setAttribute('d', dd); path.setAttribute('fill', 'none'); path.setAttribute('stroke', 'rgba(20,50,30,.95)'); path.setAttribute('stroke-width', '1.6');
    svg.appendChild(path); box.appendChild(svg);
    for (var i = 0; i < n; i++) box.appendChild(bulb(i * step + step / 2, 2 + sag + 6, i));
  }


  /* ---------- marketplace building: blinking lights + snow on the roof ---------- */
  // points in % of building-marketplace.webp (1600×872)
  var BLD_LINES = [
    { snow: 1, pts: [[17, 11.2], [59, 1.9]] },                     // top yellow roof edge
    { snow: 0, pts: [[12, 20.6], [48.6, 13]] },                    // window frame top
    { snow: 1, pts: [[9, 54], [59.5, 52.2]] },                     // canopy edge
    { snow: 1, pts: [[60, 1.2], [70, 2.3]] },                      // white tower top
    { snow: 0, pts: [[4.5, 70], [78, 70]] },                       // sign top
    { snow: 1, pts: [[93.5, 32], [98.5, 38]] }                     // right wing edge
  ];
  function addBuilding() {
    var link = document.querySelector('.showroom-store-link'); if (!link) return;
    var img = link.querySelector('img'); if (!img || !img.offsetWidth) return;
    var old = link.querySelector('.xmas-bld'); if (old) old.remove();
    if (getComputedStyle(link).position === 'static') link.style.position = 'relative';
    var box = document.createElement('div'); box.className = 'xmas-bld'; box.setAttribute('aria-hidden', 'true');
    var w = img.offsetWidth, h = img.offsetHeight;
    box.style.cssText = 'left:' + img.offsetLeft + 'px;top:' + img.offsetTop + 'px;width:' + w + 'px;height:' + h + 'px';
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    var k = 0, step = Math.max(9, w / 70);
    BLD_LINES.forEach(function (L) {
      var a = L.pts[0], b = L.pts[1], x1 = a[0] * w / 100, y1 = a[1] * h / 100, x2 = b[0] * w / 100, y2 = b[1] * h / 100;
      if (L.snow) {                                                // a soft pile of snow along the edge
        var sn = document.createElementNS(ns, 'path'), len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(3, Math.round(len / 14)), d = 'M' + x1 + ' ' + y1;
        for (var i = 1; i <= n; i++) { var t = i / n, mx = x1 + (x2 - x1) * (t - 0.5 / n), my = y1 + (y2 - y1) * (t - 0.5 / n) - (3 + (i % 3)); d += ' Q' + mx + ' ' + my + ' ' + (x1 + (x2 - x1) * t) + ' ' + (y1 + (y2 - y1) * t); }
        sn.setAttribute('d', d); sn.setAttribute('fill', 'none'); sn.setAttribute('stroke', '#fff'); sn.setAttribute('stroke-width', Math.max(3, w / 260)); sn.setAttribute('stroke-linecap', 'round');
        sn.setAttribute('style', 'filter:drop-shadow(0 1px 1px rgba(0,30,80,.35))');
        svg.appendChild(sn);
      }
      var cnt = Math.max(3, Math.round(Math.hypot(x2 - x1, y2 - y1) / step));
      for (var j = 0; j <= cnt; j++) { var tt = j / cnt; box.appendChild(bulb(x1 + (x2 - x1) * tt, y1 + (y2 - y1) * tt + 3, k++)); }
    });
    box.insertBefore(svg, box.firstChild);
    link.appendChild(box);
  }
  /* ---------- snow bank on the ground of the hero scene ---------- */
  function addBank() {
    var scene = document.querySelector('.showroom-scene'); if (!scene || scene.querySelector('.xmas-bank') || !scene.offsetHeight) return;
    var b = document.createElement('div'); b.className = 'xmas-bank'; b.setAttribute('aria-hidden', 'true');
    b.innerHTML = '<svg viewBox="0 0 1000 60" preserveAspectRatio="none"><defs><linearGradient id="xmasSnowG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d9e6f7"/></linearGradient></defs>' +
      '<path fill="rgba(200,220,245,.55)" d="M0 30 Q60 12 120 26 T250 22 T380 28 T520 18 T660 26 T800 20 T930 27 T1000 22 V60 H0Z"/>' +
      '<path fill="url(#xmasSnowG)" d="M0 40 Q70 24 140 36 T290 32 T430 38 T570 30 T710 37 T850 31 T1000 36 V60 H0Z"/></svg>';
    scene.appendChild(b);
  }

  /* ---------- festive announcement ---------- */
  var msg;
  function festiveMsg() {
    msg = document.querySelector('.co-msg');
    if (!msg || getComputedStyle(msg).display === 'none') return false;
    msg.classList.add('xmas');
    var lb = msg.querySelector('.co-msg-lb'), tx = msg.querySelector('.co-msg-tx'), ic = msg.querySelector('.co-msg-ic');
    if (ic) ic.textContent = '🎄';
    if (lb) lb.textContent = 'Season’s Greetings from ASSURICH';
    if (!msg.querySelector('.xmas-tg')) { var t0 = document.createElement('button'); t0.type = 'button'; t0.className = 'xmas-tg'; msg.appendChild(t0); }
    if (tx) tx.innerHTML = '<b>Merry Christmas &amp; Happy New Year 2027!</b> Thank you for your trust and partnership this year — we look forward to serving you in 2027.';
    var tg = msg.querySelector('.xmas-tg'); if (tg) bindToggle(tg);
    frame(msg, 24);
    return true;
  }

  /* ---------- greeting pill ---------- */
  function pill() {
    if (store.get('assurich-xmas-pill') === '1') return;
    var p = document.createElement('div'); p.className = 'xmas-pill'; p.setAttribute('role', 'status');
    p.innerHTML = '<span>🎄 <b>Merry Christmas</b><span class="t2"> &amp; Happy New Year 2027</span></span>' +
      '<button type="button" class="tg"></button><button type="button" class="x" aria-label="Close">×</button>';
    bindToggle(p.querySelector('.tg'));
    p.querySelector('.x').onclick = function () { p.classList.remove('on'); store.set('assurich-xmas-pill', '1'); setTimeout(function () { p.remove(); }, 700); };
    document.body.appendChild(p);
    setTimeout(function () { p.classList.add('on'); frame(p, 20); }, 1600);
    setTimeout(function () { if (p.isConnected) p.classList.remove('on'); }, 16000);
  }


  /* ---------- snow that settles and builds up on boxes ---------- */
  var piles = [], pileMap = new WeakMap(), STEP = 3;
  function gauss(p, c, amp, sig) {
    var n = p.h.length, a = Math.max(0, Math.floor(c - sig * 3)), b = Math.min(n - 1, Math.ceil(c + sig * 3));
    for (var i = a; i <= b; i++) { var v = p.h[i] + amp * Math.exp(-((i - c) * (i - c)) / (2 * sig * sig)); p.h[i] = Math.min(v, p.cap[i]); }
  }
  function findPiles() {
    PILE_SEL.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        if (pileMap.has(el)) return;
        var w = el.offsetWidth; if (w < 80) return;
        var n = Math.ceil(w / STEP) + 1, rad = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
        var maxH = Math.max(12, Math.min(30, w * 0.04));
        var p = { el: el, w: w, h: new Float32Array(n), cap: new Float32Array(n), balls: [], maxH: maxH };
        for (var i = 0; i < n; i++) {
          var px = i * STEP, edge = Math.min(px, w - px), u = Math.min(1, edge / (rad * 0.9 + 10));
          p.cap[i] = maxH * Math.pow(Math.max(0, u), 0.75);
        }
        var m = Math.max(2, Math.round(w / 110));                          // a light first layer with a few soft mounds
        for (var k = 0; k < m; k++) gauss(p, Math.random() * n, maxH * (0.35 + Math.random() * 0.4), (18 + Math.random() * 30) / STEP);
        for (var j = 0; j < n; j++) p.h[j] = Math.min(p.cap[j], p.h[j] + maxH * 0.12);
        if (Math.random() < 0.7) p.balls.push({ i: Math.floor(n * (0.15 + Math.random() * 0.7)), r: 4 + Math.random() * 5 });
        pileMap.set(el, p); piles.push(p);
      });
    });
  }
  function relax(p) {                                                    // snow slides down steep slopes -> soft natural mounds
    var h = p.h, n = h.length;
    for (var k = 0; k < 70; k++) {
      var i = 1 + Math.floor(Math.random() * (n - 2)), j = Math.random() < 0.5 ? i - 1 : i + 1, d = h[i] - h[j];
      if (d > 0.9 && h[j] + d * 0.25 <= p.cap[j]) { h[i] -= d * 0.25; h[j] += d * 0.25; }
    }
  }
  function drawPile(p, r) {
    var h = p.h, n = h.length, x0 = r.left, y0 = r.top + 1, i, k = p.k || 1, st = STEP * k;
    var g = ctx.createLinearGradient(0, y0 - p.maxH * k, 0, y0);
    g.addColorStop(0, '#fbfcfd'); g.addColorStop(0.55, '#eef1f5'); g.addColorStop(1, '#c9d1dc');
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.38)'; ctx.shadowBlur = 7; ctx.shadowOffsetY = 2;
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, y0);
    var px = x0, py = y0 - h[0] * k;
    ctx.lineTo(px, py);
    for (i = 1; i < n; i++) { var nx = x0 + i * st, ny = y0 - h[i] * k; ctx.quadraticCurveTo(px, py, (px + nx) / 2, (py + ny) / 2); px = nx; py = ny; }
    ctx.lineTo(x0 + (n - 1) * st, y0); ctx.closePath(); ctx.fill();
    ctx.shadowColor = 'transparent';
    for (var b = 0; b < p.balls.length; b++) {                            // snowballs resting on the pile
      var B = p.balls[b], br = B.r * k, bx = x0 + B.i * st, by = y0 - h[Math.min(n - 1, B.i)] * k - br * 0.65;
      var rg = ctx.createRadialGradient(bx - br * 0.4, by - br * 0.45, br * 0.1, bx, by, br);
      rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.7, '#e9edf2'); rg.addColorStop(1, '#bcc6d3');
      ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 1.5;
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(bx, by, br, 0, 6.283); ctx.fill();
    }
    ctx.restore();
  }
  function pileHit(f, dt) {                                              // did this flake land on a pile?
    for (var k = 0; k < piles.length; k++) {
      var p = piles[k], r = p.r; if (!r) continue;
      if (f.x <= r.left + 2 || f.x >= r.right - 2) continue;
      var st = STEP * p.k, i = Math.round((f.x - r.left) / st); if (i < 0 || i >= p.h.length) continue;
      var surf = r.top + 1 - p.h[i] * p.k;
      if (f.y >= surf && f.y - f.vy * dt - 2 <= surf) {
        if (p.h[i] < p.cap[i] - 0.3) {
          gauss(p, i, f.r * 0.7, (5 + f.r * 1.8) / STEP);
          if (p.balls.length < 4 && f.r > 4 && p.h[i] > p.maxH * 0.5 && Math.random() < 0.05) p.balls.push({ i: i, r: 3 + Math.random() * 4 });
        }
        return true;
      }
    }
    return false;
  }

  /* ---------- snow + twinkling stars ---------- */
  var cv, ctx, W, H, DPR, flakes = [], stars = [], raf = 0, last = 0, sprite;
  function makeSprite() {
    var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d');
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.95)'); gr.addColorStop(.7, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 32, 0, 6.283); g.fill(); return c;
  }
  function size() { DPR = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
  function makeFlake(top) {
    var z = Math.pow(Math.random(), 1.8);                               // 0 = far, 1 = near
    var r = 1.2 + z * (mobile ? 4 : 5.5);
    return { x: rnd(0, W), y: top ? rnd(-H, 0) : rnd(0, H), r: r, vy: 14 + z * 46, sway: rnd(0.3, 1.1), amp: 8 + z * 22, ph: rnd(0, 6.28), a: 0.45 + z * 0.5 };
  }
  function makeStar() { return { x: rnd(0, W), y: rnd(H * 0.03, H * (mobile ? 0.3 : 0.38)), s: rnd(5, mobile ? 10 : 13), sp: rnd(0.8, 2.2), ph: rnd(0, 6.28), gold: Math.random() < 0.55 }; }
  function build() {
    var nf = reduce ? 0 : Math.min(Math.round((W * H) / (mobile ? 3200 : 4200)), mobile ? 170 : 420);
    flakes = []; stars = [];
    for (var i = 0; i < nf; i++) flakes.push(makeFlake(false));
    for (var j = 0; j < (mobile ? 10 : 18); j++) stars.push(makeStar());
  }
  function drawStar(s, t) {
    var tw = Math.pow(0.5 + 0.5 * Math.sin(t * s.sp + s.ph), 3); if (tw < 0.03) return;
    var L = s.s * (0.5 + tw), w = L * 0.16, c = s.gold ? '255,214,110' : '255,255,255';
    ctx.save(); ctx.translate(s.x, s.y); ctx.globalAlpha = tw;
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, L * 1.2); g.addColorStop(0, 'rgba(' + c + ',.55)'); g.addColorStop(1, 'rgba(' + c + ',0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, L * 1.2, 0, 6.283); ctx.fill();
    ctx.fillStyle = 'rgba(' + c + ',1)'; ctx.beginPath();
    ctx.moveTo(0, -L); ctx.quadraticCurveTo(w, -w, L, 0); ctx.quadraticCurveTo(w, w, 0, L); ctx.quadraticCurveTo(-w, w, -L, 0); ctx.quadraticCurveTo(-w, -w, 0, -L); ctx.fill();
    ctx.restore();
  }
  function tick(ts) {
    raf = requestAnimationFrame(tick);
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; var t = ts / 1000;
    ctx.clearRect(0, 0, W, H);
    for (var j = 0; j < stars.length; j++) { var s = stars[j]; if (Math.sin(t * s.sp + s.ph) < -0.98 && Math.random() < 0.02) { var n = makeStar(); s.x = n.x; s.y = n.y; } drawStar(s, t); }
    for (var q = 0; q < piles.length; q++) {                              // where each pile is right now
      var pp = piles[q], rr = pp.el.isConnected ? pp.el.getBoundingClientRect() : null;
      pp.r = (rr && rr.width > 60 && rr.top > 30 && rr.top < H && getComputedStyle(pp.el).visibility !== 'hidden') ? rr : null;
      if (pp.r && pp.el.classList.contains('slide') && !pp.el.classList.contains('active')) pp.r = null;   // only the front card (side cards are tilted in 3D)
      if (pp.r) { pp.k = rr.width / pp.w; if (pp.k < 0.7 || pp.k > 1.4) pp.r = null; }   // follows the card's scale; skip far side cards
    }
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i]; f.y += f.vy * dt; f.x += (Math.cos(t * f.sway + f.ph) * f.amp * f.sway + 6) * dt;   // gentle swaying drift
      if (f.y > H + 10 || (f.r > 1.8 && pileHit(f, dt))) { var nf = makeFlake(true); nf.y = -10; flakes[i] = f = nf; }
      if (f.x > W + 10) f.x = -10; else if (f.x < -10) f.x = W + 10;
      var s2 = f.r * 2.6; ctx.globalAlpha = f.a; ctx.drawImage(sprite, f.x - s2 / 2, f.y - s2 / 2, s2, s2);
    }
    ctx.globalAlpha = 1;
    for (var z = 0; z < piles.length; z++) if (piles[z].r) { relax(piles[z]); drawPile(piles[z], piles[z].r); }
  }
  function start() { if (cv) return; cv = document.createElement('canvas'); cv.id = 'xmas-cv'; cv.setAttribute('aria-hidden', 'true'); ctx = cv.getContext('2d'); sprite = sprite || makeSprite(); document.body.appendChild(cv); size(); build(); last = 0; raf = requestAnimationFrame(tick); }
  function stop() { cancelAnimationFrame(raf); raf = 0; if (cv) { cv.remove(); cv = null; } }
  var toggles = [];
  function label() { toggles.forEach(function (b) { b.textContent = cv ? '❄ Snow off' : '❄ Snow on'; }); }
  function bindToggle(b) { toggles.push(b); b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); if (cv) { stop(); store.set('assurich-xmas-off', '1'); } else { start(); store.set('assurich-xmas-off', '0'); } label(); }; label(); }

  var rt;
  addEventListener('resize', function () {
    clearTimeout(rt); rt = setTimeout(function () {
      mobile = innerWidth < 900;
      if (cv) { size(); build(); }
      var l = document.querySelector('.xmas-lights'); if (l) { l.remove(); addLights(); }
      if (msg && msg.classList.contains('xmas')) frame(msg, 24);
      addBuilding();
    }, 250);
  });
  document.addEventListener('visibilitychange', function () {
    if (!cv) return;
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
  });

  function init() {
    addLights();
    addBuilding(); addBank();
    if (!snowOff) start();
    var hasBox = festiveMsg();
    if (!hasBox) pill();
    findPiles();
    setTimeout(function () { addBuilding(); findPiles(); }, 2500);
    setInterval(findPiles, 4000);           // cards that appear later
    label();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
