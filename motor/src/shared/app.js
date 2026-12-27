/**
 * Runtime progresivo mínimo (sin dependencias).
 * Revelado suave, cierre del menú móvil y barra superior de progreso de lectura.
 */
(() => {
  const barra = document.querySelector('.progreso-scroll');
  if (barra) {
    const actualizarProgreso = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const pct = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
      barra.style.width = `${pct.toFixed(1)}%`;
    };
    window.addEventListener('scroll', actualizarProgreso, { passive: true });
    actualizarProgreso();
  }

  document.addEventListener('click', (e) => {
    const enlace = e.target && e.target.closest('.menu-movil-panel a');
    if (!enlace) return;
    const menu = enlace.closest('details.menu-movil');
    if (menu) menu.removeAttribute('open');
  });

  const nodos = document.querySelectorAll('[data-revelar]');
  if (!nodos.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const obs = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('revelar-visible');
          obs.unobserve(entrada.target);
        }
      });
    },
    { threshold: 0.1 },
  );

  nodos.forEach((el) => {
    el.classList.add('revelar-armado');
    obs.observe(el);
  });
})();
