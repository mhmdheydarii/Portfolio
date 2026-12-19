/* =========================================================
   main.js — core behaviour
   Smooth scrolling (Lenis), mobile menu, nav state, back-to-top,
   footer year. Runs without any third-party library available.
   ========================================================= */

(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');

  // Shared state for the other scripts
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.portfolio = Object.assign(window.portfolio || {}, { reduceMotion });

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Smooth scrolling (Lenis) ---------- */
  let lenis = null;

  if (!reduceMotion && typeof window.Lenis === 'function') {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    window.portfolio.lenis = lenis;

    if (window.gsap && window.ScrollTrigger) {
      // Keep GSAP ScrollTrigger in sync with Lenis's scroll position
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  const NAV_OFFSET = () => (window.innerWidth <= 640 ? 64 : 72) + 8;

  function scrollToTarget(target) {
    if (lenis) {
      lenis.scrollTo(target, { offset: -NAV_OFFSET(), duration: 1.4 });
    } else {
      const top = target.getBoundingClientRect().top + window.scrollY - NAV_OFFSET();
      window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }

  /* ---------- In-page anchor links ---------- */
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const hash = link.getAttribute('href');
    if (hash === '#') return;

    const target = document.querySelector(hash);
    if (!target) return;

    event.preventDefault();
    closeMenu();
    scrollToTarget(target);

    // Move focus for keyboard and screen reader users after the jump
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
  });

  /* ---------- Mobile menu ---------- */
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.getElementById('mobile-menu');

  const menuIsOpen = () => toggle && toggle.getAttribute('aria-expanded') === 'true';

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    document.body.classList.toggle('menu-open', open);

    if (lenis) {
      open ? lenis.stop() : lenis.start();
    }
    if (!open) return;
    const firstLink = menu.querySelector('a');
    if (firstLink) firstLink.focus({ preventScroll: true });
  }

  function openMenu() {
    setMenu(true);
  }

  function closeMenu() {
    if (menuIsOpen()) setMenu(false);
  }

  if (toggle) {
    toggle.addEventListener('click', () => {
      menuIsOpen() ? closeMenu() : openMenu();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuIsOpen()) {
      closeMenu();
      toggle.focus();
    }
  });

  // Close the overlay if the viewport grows back to desktop width
  window.matchMedia('(min-width: 1025px)').addEventListener('change', (e) => {
    if (e.matches) closeMenu();
  });

  /* ---------- Nav background + scroll progress ---------- */
  const nav = document.querySelector('[data-nav]');
  const progress = document.querySelector('[data-progress]');

  const updateScrollState = () => {
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 24);

    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progress.style.transform = `scaleX(${ratio})`;
    }
  };
  window.addEventListener('scroll', updateScrollState, { passive: true });
  window.addEventListener('resize', updateScrollState);
  updateScrollState();
})();

function openImage(src) {
  const modal = document.getElementById('imageModal');
  const image = document.getElementById('modalImage');
  if (!modal || !image) return;

  image.src = src;
  modal.classList.add('is-open');
  document.body.classList.add('modal-open');
}

function closeImage(event) {
  const modal = document.getElementById('imageModal');
  if (!modal) return;

  // Close when clicking the backdrop or the close button, not the image itself
  if (event && event.target && event.target.tagName === 'IMG') return;

  modal.classList.remove('is-open');
  document.body.classList.remove('modal-open');
}

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const modal = document.getElementById('imageModal');
  if (modal && modal.classList.contains('is-open')) closeImage();
});