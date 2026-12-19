/**
 * Reveal sekali jalan (once) untuk elemen [data-reveal] di bawah fold.
 * - State tersembunyi hanya aktif bila JS berjalan (class .js-anim di <html>),
 *   jadi tanpa JS / reduced-motion elemen tetap terlihat.
 * - MutationObserver global menangkap konten async (kartu dari API)
 *   dan halaman hasil navigasi SPA tanpa wiring per komponen.
 * - Setelah transisi selesai, atribut dibersihkan agar transition hover
 *   komponen (mis. kartu) kembali berfungsi normal.
 */
let started = false;

export function initReveal() {
  if (started || typeof IntersectionObserver === 'undefined') return;
  started = true;

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        io.unobserve(el);
        el.classList.add('is-in');
        window.setTimeout(() => {
          el.classList.remove('is-in');
          el.removeAttribute('data-reveal');
          el.style.removeProperty('--i');
        }, 1100);
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
  );

  const register = (node: Node) => {
    if (node.nodeType !== 1) return;
    const el = node as Element;
    el.querySelectorAll?.('[data-reveal]').forEach((n) => io.observe(n));
    if (el.matches?.('[data-reveal]')) io.observe(el);
  };

  register(document.body);

  new MutationObserver((mutations) => {
    for (const m of mutations) m.addedNodes.forEach(register);
  }).observe(document.body, { childList: true, subtree: true });
}
