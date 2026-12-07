/* ASSURICH – Site Header behaviour (Rev1) */
(function () {
  const header = document.getElementById('ah-header');
  if (!header) return;

  const burger = document.getElementById('ah-burger');
  const searchBtn = document.getElementById('ah-search-btn');
  const searchBox = document.getElementById('ah-search');
  const dropBtns = header.querySelectorAll('.ah-item > button.ah-link');

  // 1) แถบติดด้านบนเมื่อเลื่อนหน้า
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // 2) เมนูย่อย (คลิก/แตะ — ใช้ได้ทั้งคอมและมือถือ)
  const closeAll = (except) => dropBtns.forEach((b) => {
    if (b === except) return;
    b.setAttribute('aria-expanded', 'false');
    b.parentElement.classList.remove('is-open');
  });
  dropBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = btn.getAttribute('aria-expanded') !== 'true';
      closeAll(btn);
      btn.setAttribute('aria-expanded', String(open));
      btn.parentElement.classList.toggle('is-open', open);
    });
  });

  // 3) ช่องค้นหา
  searchBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const show = searchBox.hasAttribute('hidden');
    searchBox.toggleAttribute('hidden', !show);
    searchBtn.setAttribute('aria-expanded', String(show));
    if (show) searchBox.querySelector('input').focus();
  });
  searchBox.addEventListener('click', (e) => e.stopPropagation());

  // 4) เมนู ☰ มือถือ
  burger.addEventListener('click', () => {
    const open = !header.classList.contains('menu-open');
    header.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
    burger.querySelector('svg').innerHTML = open
      ? '<path d="M6 6l12 12M18 6 6 18"/>'
      : '<path d="M4 7h16M4 12h16M4 17h16"/>';
  });

  // ปิดทุกอย่างเมื่อคลิกข้างนอก หรือกด Esc
  const closeEverything = () => {
    closeAll();
    searchBox.setAttribute('hidden', '');
    searchBtn.setAttribute('aria-expanded', 'false');
  };
  document.addEventListener('click', closeEverything);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    closeEverything();
    if (header.classList.contains('menu-open')) burger.click();
  });
})();
