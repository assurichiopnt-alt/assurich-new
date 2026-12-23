/* ASSURICH view switch: Classic <-> 3D Showroom  (AVISION · view-switch · Rev5)
   Adds: (1) a nudge on the Classic page after N seconds, (2) a design vote on the Showroom page after M seconds.
   Usage (end of <body>):
   <script src="js/view-switch.js" data-view="classic" data-classic="./" data-showroom="showroom/"></script>
   on the showroom page:
   <script src="../js/view-switch.js" data-view="showroom" data-classic="../" data-showroom="./"></script>
   Optional attributes: data-nudge="12"  data-vote="30"  data-vote-url="/api/vote,https://script.google.com/macros/s/XXXX/exec" (comma = send to several)
*/
(function () {
  var me = document.currentScript;
  if (!me) return;
  var view = me.getAttribute('data-view') === 'showroom' ? 'showroom' : 'classic';
  var urls = { classic: me.getAttribute('data-classic') || '/', showroom: me.getAttribute('data-showroom') || '/showroom/' };
  var NUDGE_S = +(me.getAttribute('data-nudge') || 12);   // seconds on Classic before the invite
  var VOTE_S = +(me.getAttribute('data-vote') || 30);     // seconds in Showroom before the vote
  var VOTE_URL = me.getAttribute('data-vote-url') || '/api/vote';
  var KEY = 'assurich-view', K_NUDGE = 'assurich-nudged', K_VOTE = 'assurich-voted';

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function daysSince(k) { var t = +get(k); return t ? (Date.now() - t) / 864e5 : 1e9; }

  var css = '' +
    '.avs{position:fixed;z-index:9990;left:20px;bottom:20px;display:flex;gap:2px;padding:3px;border-radius:999px;' +
    'background:rgba(255,255,255,.92);box-shadow:0 6px 20px rgba(11,42,99,.18),0 0 0 1px rgba(11,42,99,.10);backdrop-filter:blur(8px);' +
    'font:600 12px/1 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.01em}' +
    '.avs a{display:flex;align-items:center;gap:6px;padding:8px 14px;border-radius:999px;color:#0b2a63;text-decoration:none;white-space:nowrap;transition:background .2s,color .2s}' +
    '.avs a:hover{background:rgba(4,174,238,.12)}' +
    '.avs a[aria-current="page"]{background:#0b2a63;color:#fff;cursor:default}' +
    '.avs svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '.avs .new{font-size:9px;padding:2px 5px;border-radius:6px;background:#04aeee;color:#fff}' +
    '.avs a[aria-current="page"] .new{display:none}' +
    '.avs.avs-glow a[data-v="showroom"]{animation:avsGlow 1.6s ease-in-out infinite}' +
    '@keyframes avsGlow{0%,100%{box-shadow:0 0 0 0 rgba(4,174,238,.0)}50%{box-shadow:0 0 0 6px rgba(4,174,238,.28)}}' +
    /* popup card */
    '.avp{position:fixed;z-index:9991;left:20px;bottom:72px;width:300px;padding:16px 16px 14px;border-radius:16px;background:#fff;color:#0b2a63;' +
    'box-shadow:0 18px 48px rgba(11,42,99,.25),0 0 0 1px rgba(11,42,99,.08);font:500 13px/1.45 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;' +
    'opacity:0;transform:translateY(14px) scale(.98);transition:opacity .35s,transform .45s cubic-bezier(.2,.8,.2,1)}' +
    '.avp.on{opacity:1;transform:none}' +
    '.avp small{display:block;font:800 10px/1 Inter,sans-serif;letter-spacing:.18em;color:#04aeee;margin-bottom:6px}' +
    '.avp b{display:block;font:800 16px/1.25 Inter,sans-serif;margin-bottom:4px}' +
    '.avp p{margin:0 0 12px;color:rgba(11,42,99,.72)}' +
    '.avp .row{display:flex;gap:8px}' +
    '.avp button,.avp a.btn{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;padding:10px 12px;border-radius:999px;border:1px solid #c8d6e8;background:#fff;color:#0b2a63;font:700 13px/1 Inter,sans-serif;cursor:pointer;text-decoration:none}' +
    '.avp a.btn{white-space:nowrap}' +
    '.avp .pri{background:#0b2a63;border-color:#0b2a63;color:#fff}' +
    '.avp .pri:hover{background:#04aeee;border-color:#04aeee}' +
    '.avp button:not(.pri):hover{border-color:#04aeee;background:rgba(4,174,238,.08)}' +
    '.avp .x{position:absolute;top:8px;right:8px;flex:none;width:28px;height:28px;padding:0;border:0;background:none;color:rgba(11,42,99,.5);font-size:18px}' +
    '.avp .bar{height:3px;border-radius:3px;background:rgba(4,174,238,.15);margin-top:12px;overflow:hidden}' +
    '.avp .bar i{display:block;height:100%;width:100%;background:#04aeee;transform-origin:left;animation:avpBar 12s linear forwards}' +
    '@keyframes avpBar{to{transform:scaleX(0)}}' +
    '@media (max-width:900px){.avs{left:auto;right:10px;bottom:auto;top:calc(var(--avs-top,64px) + env(safe-area-inset-top));font-size:10.5px;padding:2px}.avs a{padding:6px 9px;gap:4px}.avs svg{width:12px;height:12px}' +
    '.avp{left:10px;right:10px;width:auto;bottom:calc(84px + env(safe-area-inset-bottom))}}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var nav = document.createElement('nav');
  nav.className = 'avs';
  nav.setAttribute('aria-label', 'Choose website view');
  nav.innerHTML =
    '<a href="' + urls.classic + '" data-v="classic"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/></svg>Classic</a>' +
    '<a href="' + urls.showroom + '" data-v="showroom"><svg viewBox="0 0 24 24"><path d="M12 3 3 8l9 5 9-5-9-5zM3 8v8l9 5 9-5V8"/></svg>3D Showroom<span class="new">NEW</span></a>';
  nav.querySelector('[data-v="' + view + '"]').setAttribute('aria-current', 'page');
  nav.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    if (a.getAttribute('aria-current') === 'page') { e.preventDefault(); return; }
    set(KEY, a.getAttribute('data-v'));
  });

  function popup(html, autoHideS) {
    var d = document.createElement('div');
    d.className = 'avp';
    d.setAttribute('role', 'dialog');
    d.innerHTML = '<button class="x" aria-label="Close">×</button>' + html + (autoHideS ? '<div class="bar"><i style="animation-duration:' + autoHideS + 's"></i></div>' : '');
    document.body.appendChild(d);
    requestAnimationFrame(function () { requestAnimationFrame(function () { d.classList.add('on'); }); });
    var t = autoHideS ? setTimeout(close, autoHideS * 1000) : 0;
    function close() { clearTimeout(t); d.classList.remove('on'); nav.classList.remove('avs-glow'); setTimeout(function () { d.remove(); }, 400); }
    d.querySelector('.x').onclick = close;
    return { el: d, close: close };
  }

  /* (1) Classic page: invite to try the Showroom, once per 7 days, only if not voted yet */
  function nudge() {
    if (view !== 'classic' || get(K_VOTE) || daysSince(K_NUDGE) < 7) return;
    setTimeout(function () {
      if (document.hidden) return;
      set(K_NUDGE, Date.now());
      nav.classList.add('avs-glow');
      var p = popup('<small>NEW · 3D SHOWROOM</small><b>We built a new look for ASSURICH</b>' +
        '<p>See our products on a rotating 3D showroom. Takes 30 seconds — then tell us which you prefer.</p>' +
        '<div class="row"><a class="btn pri" href="' + urls.showroom + '">Try it now →</a><button class="later">Later</button></div>', 15);
      p.el.querySelector('.later').onclick = p.close;
      p.el.querySelector('.pri').onclick = function () { set(KEY, 'showroom'); };
    }, NUDGE_S * 1000);
  }

  /* (2) Showroom page: ask for a vote after VOTE_S seconds, once */
  function sendVote(choice) {
    set(K_VOTE, choice);
    var body = JSON.stringify({ choice: choice, page: view, lang: navigator.language || '', w: innerWidth, ua: (navigator.userAgent || '').slice(0, 180), t: Date.now() });
    VOTE_URL.split(',').forEach(function (u) {
      u = u.trim(); if (!u) return;
      // text/plain = "simple" request: no CORS preflight, works with Google Apps Script and Cloudflare
      try { if (navigator.sendBeacon && navigator.sendBeacon(u, new Blob([body], { type: 'text/plain;charset=UTF-8' }))) return; } catch (e) {}
      try { fetch(u, { method: 'POST', body: body, mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, keepalive: true }); } catch (e) {}
    });
    try { if (window.gtag) gtag('event', 'design_vote', { choice: choice }); } catch (e) {}
    try { (window.dataLayer = window.dataLayer || []).push({ event: 'design_vote', choice: choice }); } catch (e) {}
  }
  function vote() {
    if (view !== 'showroom' || get(K_VOTE)) return;
    setTimeout(function () {
      if (document.hidden || get(K_VOTE)) return;
      var p = popup('<small>QUICK VOTE · 1 CLICK</small><b>Which website design do you prefer?</b>' +
        '<p>Help us choose the new ASSURICH homepage.</p>' +
        '<div class="row"><button data-c="classic">Classic</button><button class="pri" data-c="showroom">3D Showroom</button></div>');
      p.el.querySelectorAll('[data-c]').forEach(function (b) {
        b.onclick = function () {
          var c = b.getAttribute('data-c');
          sendVote(c);
          set(KEY, c); // remember the voted design as this visitor's view
          var go = c !== view; // voted the other design -> take them there
          p.el.querySelector('.row').outerHTML = '<p style="margin:0;font-weight:700;color:#0390c6">Thank you! Your vote has been counted.' + (go ? '<br><span style="font-weight:500;color:#5a6b85">Taking you to the Classic site…</span>' : '') + '</p>';
          p.el.querySelector('b').textContent = 'Thanks for your feedback 🙏';
          setTimeout(go ? function () { location.href = urls[c]; } : p.close, go ? 1800 : 2200);
        };
      });
    }, VOTE_S * 1000);
  }

  function mount() { document.body.appendChild(nav); nudge(); vote(); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  set(KEY, view);
})();
