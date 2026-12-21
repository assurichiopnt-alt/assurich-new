/* ASSURICH view switch: Classic <-> 3D Showroom  (AVISION · view-switch · Rev1)
   Usage (end of <body>):
   <script src="js/view-switch.js" data-view="classic" data-classic="./" data-showroom="showroom/"></script>
   on the showroom page:
   <script src="../js/view-switch.js" data-view="showroom" data-classic="../" data-showroom="./"></script>
*/
(function () {
  var me = document.currentScript;
  if (!me) return;
  var view = me.getAttribute('data-view') === 'showroom' ? 'showroom' : 'classic';
  var urls = { classic: me.getAttribute('data-classic') || '/', showroom: me.getAttribute('data-showroom') || '/showroom/' };
  var KEY = 'assurich-view';

  function remember(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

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
    '@media (max-width:900px){.avs{left:auto;right:10px;bottom:auto;top:calc(var(--avs-top,64px) + env(safe-area-inset-top));font-size:10.5px;padding:2px}.avs a{padding:6px 9px;gap:4px}.avs svg{width:12px;height:12px}}';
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
    remember(a.getAttribute('data-v'));
  });
  function mount() { document.body.appendChild(nav); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  remember(view);
})();
