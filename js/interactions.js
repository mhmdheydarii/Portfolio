/* =========================================================
   interactions.js — pointer and navigation interactions
   - Sliding nav indicator + active section tracking (always on)
   - Custom cursor, magnetic buttons, project spotlight
     (desktop fine pointers only, and only without reduced motion)
   ========================================================= */

(() => {
  'use strict';

  const reduceMotion = window.portfolio && window.portfolio.reduceMotion;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---------- Nav indicator + active section ---------- */
  const pill = document.querySelector('.nav__pill');
  const indicator = pill ? pill.querySelector('.nav__indicator') : null;
  const navLinks = pill ? Array.from(pill.querySelectorAll('.nav__links a')) : [];
  let activeLink = null;

  function placeIndicator(link) {
    if (!indicator || !link || !pill) return;
    // Position relative to the pill's padding box; the indicator itself sits at left: 4px
    const linkBox = link.getBoundingClientRect();
    const pillBox = pill.getBoundingClientRect();
    const linkOffset = linkBox.left - pillBox.left - pill.clientLeft;

    indicator.style.width = `${linkBox.width}px`;
    indicator.style.transform = `translateX(${linkOffset - 4}px)`;
    indicator.style.opacity = '1';
  }

  function setActive(link) {
    navLinks.forEach((item) => item.classList.toggle('is-active', item === link));
    activeLink = link;
    placeIndicator(link);
  }

  // Hover previews the destination; leaving returns to the active section
  navLinks.forEach((link) => {
    link.addEventListener('pointerenter', () => placeIndicator(link));
    link.addEventListener('focus', () => placeIndicator(link));
  });

  if (pill) {
    pill.addEventListener('pointerleave', () => {
      if (activeLink) placeIndicator(activeLink);
      else if (indicator) indicator.style.opacity = '0';
    });
  }

  // Highlight the link whose section sits near the middle of the viewport
  const sectionMap = navLinks
    .map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) }))
    .filter((pair) => pair.section);

  if ('IntersectionObserver' in window && sectionMap.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const match = sectionMap.find((pair) => pair.section === entry.target);
          if (match && match.link !== activeLink) setActive(match.link);
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );

    sectionMap.forEach((pair) => observer.observe(pair.section));
  }

  window.addEventListener('resize', () => {
    if (activeLink) placeIndicator(activeLink);
  });

  // Make sure the indicator is positioned once fonts have settled
  window.addEventListener('load', () => {
    if (activeLink) placeIndicator(activeLink);
  });

  /* ---------- Effects gated to desktop fine pointers ---------- */
  if (!finePointer || reduceMotion) return;

  /* ---------- Custom cursor ---------- */
  const cursor = document.createElement('div');
  cursor.className = 'cursor';
  cursor.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cursor);
  document.documentElement.classList.add('has-cursor');

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let running = false;

  const renderCursor = () => {
    currentX += (targetX - currentX) * 0.22;
    currentY += (targetY - currentY) * 0.22;
    cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;

    if (Math.abs(targetX - currentX) > 0.1 || Math.abs(targetY - currentY) > 0.1) {
      requestAnimationFrame(renderCursor);
    } else {
      running = false;
    }
  };

  window.addEventListener(
    'pointermove',
    (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      cursor.classList.add('is-visible');
      if (!running) {
        running = true;
        requestAnimationFrame(renderCursor);
      }
    },
    { passive: true }
  );

  document.addEventListener('pointerout', (event) => {
    if (!event.relatedTarget) cursor.classList.remove('is-visible');
  });

  const interactiveSelector = 'a, button, .chip';

  document.addEventListener('pointerover', (event) => {
    const hit = event.target.closest(interactiveSelector);
    cursor.classList.toggle('is-hover', Boolean(hit));
  });

  /* ---------- Magnetic buttons ---------- */
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (event) => {
      const box = el.getBoundingClientRect();
      const offsetX = (event.clientX - box.left - box.width / 2) * 0.22;
      const offsetY = (event.clientY - box.top - box.height / 2) * 0.3;
      el.style.translate = `${offsetX.toFixed(1)}px ${offsetY.toFixed(1)}px`;
    });

    el.addEventListener('pointerleave', () => {
      el.style.translate = '';
    });
  });

  /* ---------- Project spotlight (follows the pointer inside each card) ---------- */
  document.querySelectorAll('.project-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const box = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - box.left}px`);
      card.style.setProperty('--my', `${event.clientY - box.top}px`);
    });
  });
})();
