/* Mobile menu toggle and sticky header for The Manufacturing House. */
(function () {
  var root = document.documentElement;
  function btn() { return document.querySelector('.mnav-btn'); }
  function setOpen(open) {
    root.classList.toggle('mnav-open', open);
    var b = btn();
    if (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); b.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    if (e.target.closest('.mnav-btn')) { setOpen(!root.classList.contains('mnav-open')); return; }
    if (root.classList.contains('mnav-open') && e.target.closest('header nav a, header a.btn')) setOpen(false);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 900) setOpen(false); });
  function onScroll() { root.classList.toggle('mnav-scrolled', window.scrollY > 80); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
