/* Steady Ground — navigation, theme controls and progressive scroll enhancements. */
(() => {
  'use strict';
  const root = document.documentElement;
  const menu = document.querySelector('#menu');
  const nav = document.querySelector('#navlinks');
  const theme = document.querySelector('#theme-select');
  const progress = document.querySelector('#reading-bar');
  const back = document.querySelector('#back-to-top');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  // The CSS handles automatic system theme changes without JavaScript listeners.
  theme.value = root.dataset.theme || 'system';
  theme.closest('label').hidden = false;
  theme.addEventListener('change', () => {
    if (theme.value === 'system') delete root.dataset.theme;
    else root.dataset.theme = theme.value;
    try { localStorage.setItem('steady-ground-theme', theme.value); } catch (_) {}
  });

  function closeMenu() {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  }
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      closeMenu(); menu.focus();
    }
  });
  window.matchMedia('(max-width: 650px)').addEventListener('change', closeMenu);

  // Reveal elements only as they approach the viewport. No content is hidden without JS.
  const revealElements = [...document.querySelectorAll('.card, .study, .action, .intro')];
  let observer;
  function configureReveals() {
    if (observer) observer.disconnect();
    revealElements.forEach(el => el.classList.remove('reveal-pending'));
    if (reduced.matches || !('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('reveal-pending');
          entry.target.classList.add('reveal-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px 60px 0px', threshold: 0.05 });
    revealElements.forEach(el => {
      if (el.classList.contains('reveal-visible')) return;
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add('reveal-pending'); observer.observe(el);
      }
    });
  }
  configureReveals();
  reduced.addEventListener('change', configureReveals);

  // Scroll position: progress bar, active navigation and back-to-top affordance.
  const sections = [...document.querySelectorAll('main section[id]')];
  const navLinks = [...nav.querySelectorAll('a:not(.button)')];
  const topicSections = new Set(['topics', 'neglect', 'loss', 'structure']);
  let scheduled = false;
  function updateScroll() {
    scheduled = false;
    const max = Math.max(0, root.scrollHeight - window.innerHeight);
    const fraction = max ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progress.style.transform = `scaleX(${fraction})`;
    back.hidden = window.scrollY < 500;
    const offset = document.querySelector('.nav').getBoundingClientRect().height + 32;
    let active = '';
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= offset) active = section.id;
    }
    if (max > 0 && fraction >= .995) active = 'research';
    const hash = topicSections.has(active) ? '#topics' : `#${active}`;
    navLinks.forEach(link => {
      if (link.getAttribute('href') === hash) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function requestUpdate() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(updateScroll); }
  }
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  window.addEventListener('load', requestUpdate);
  document.querySelectorAll('details').forEach(el => el.addEventListener('toggle', requestUpdate));
  if ('ResizeObserver' in window) new ResizeObserver(requestUpdate).observe(document.body);
  back.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced.matches ? 'instant' : 'smooth' }));
  updateScroll();
})();
