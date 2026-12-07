/* =========================================================
   animations.js — GSAP choreography
   Loader → hero entrance → scroll-triggered reveals, parallax
   and the timeline progress rail.
   If GSAP is unavailable or reduced motion is requested, this
   script exits and all content stays visible in its final state.
   ========================================================= */

(() => {
  'use strict';

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const reduceMotion = window.portfolio && window.portfolio.reduceMotion;

  if (!gsap || !ScrollTrigger || reduceMotion) return;

  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add('js-ready');

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const ease = {
    enter: 'expo.out',
    move: 'power3.out',
    loader: 'expo.inOut',
  };

  /* ---------- Initial states (set before anything is painted) ---------- */
  const heroItems = $$('[data-hero]');
  const heroLines = $$('.hero__title .line > span');
  const terminal = $('[data-terminal]');
  const terminalLines = $$('[data-line]');

  gsap.set(heroItems, { opacity: 0, y: 28 });
  gsap.set(heroLines, { yPercent: 115 });
  if (terminal) gsap.set(terminal, { opacity: 0, y: 48 });
  gsap.set(terminalLines, { opacity: 0, x: -8 });

  /* ---------- Hero entrance ---------- */
  function playHero() {
    const tl = gsap.timeline({ defaults: { ease: ease.enter } });

    tl.to(heroLines, { yPercent: 0, duration: 1.5, stagger: 0.12 }, 0)
      .to(heroItems, { opacity: 1, y: 0, duration: 1.2, stagger: 0.09 }, 0.15)
      .to(terminal, { opacity: 1, y: 0, duration: 1.6 }, 0.3)
      .to(terminalLines, { opacity: 1, x: 0, duration: 0.6, stagger: 0.16, ease: 'power2.out' }, 0.8);

    return tl;
  }

  /* ---------- Page loader, then hero ---------- */
  const loader = $('.loader');
  const bar = $('.loader__bar span');
  const name = $('.loader__name');

  if (loader && bar) {
    const intro = gsap.timeline({
      onComplete: () => loader.remove(),
    });

    gsap.set(name, { opacity: 0, y: 14 });

    intro
      .to(name, { opacity: 1, y: 0, duration: 0.8, ease: ease.move })
      .to(bar, { scaleX: 1, duration: 1.1, ease: 'power2.inOut' }, 0.1)
      .to(loader, { yPercent: -100, duration: 1, ease: ease.loader }, '+=0.15')
      .add(playHero, '-=0.55');
  } else {
    playHero();
  }

  /* ---------- Scroll-triggered reveals ---------- */
  $$('[data-reveal]').forEach((el) => {
    if (el.closest('.hero')) return;

    gsap.fromTo(
      el,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 1.1,
        ease: ease.enter,
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });

  /* ---------- Staggered groups ---------- */
  $$('[data-stagger]').forEach((group) => {
    const children = Array.from(group.children);
    if (!children.length) return;

    gsap.fromTo(
      children,
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        stagger: 0.12,
        ease: ease.enter,
        scrollTrigger: {
          trigger: group,
          start: 'top 85%',
          once: true,
        },
      }
    );
  });

  /* ---------- Subtle parallax (scrubbed, transform only) ---------- */
  $$('[data-parallax]').forEach((el) => {
    const speed = parseFloat(el.dataset.parallax) || 0.2;
    const section = el.closest('section') || el;

    gsap.to(el, {
      y: () => -speed * 120,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
  });

  /* ---------- Timeline progress rail ---------- */
  const timeline = $('.timeline');
  const progress = $('.timeline__progress');

  if (timeline && progress) {
    gsap.fromTo(
      progress,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: timeline,
          start: 'top 70%',
          end: 'bottom 65%',
          scrub: true,
        },
      }
    );
  }

  /* Recalculate trigger positions once everything (fonts, images) has loaded */
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();

