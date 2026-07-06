/* ==========================================================
   NOIR CUTS Studio — Script
   Sticky nav, mobile menu, smooth scroll, scroll reveal,
   active-nav highlighting, custom cursor, parallax, carousels.
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- LOADER ---------------- */
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => {
    setTimeout(() => loader && loader.classList.add('is-hidden'), 400);
  });
  // Fallback in case 'load' already fired or is slow to trigger visually
  setTimeout(() => loader && loader.classList.add('is-hidden'), 2200);

  /* ---------------- STICKY NAV (solid on scroll + hide on scroll-down) ---------------- */
  const nav = document.getElementById('site-nav');
  let lastScrollY = window.scrollY;

  const handleNavScroll = () => {
    const y = window.scrollY;

    if (y > 40) {
      nav.classList.add('nav-solid');
    } else {
      nav.classList.remove('nav-solid');
    }

    // Hide nav on fast scroll down, reveal on scroll up (desktop-friendly, subtle)
    if (y > lastScrollY && y > 200) {
      nav.classList.add('nav-hidden');
    } else {
      nav.classList.remove('nav-hidden');
    }
    lastScrollY = y;
  };

  let navTicking = false;
  window.addEventListener('scroll', () => {
    if (!navTicking) {
      window.requestAnimationFrame(() => {
        handleNavScroll();
        navTicking = false;
      });
      navTicking = true;
    }
  }, { passive: true });
  handleNavScroll();

  /* ---------------- MOBILE MENU TOGGLE ---------------- */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('is-open');
      menuToggle.classList.toggle('is-open', isOpen);
      menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    document.querySelectorAll('.mobile-idx-link, #mobile-menu a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('is-open');
        menuToggle.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------------- SMOOTH SCROLL FOR ANCHORS ---------------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId.length > 1) {
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          const navHeight = nav ? nav.offsetHeight : 0;
          const targetPosition = targetEl.getBoundingClientRect().top + window.scrollY - navHeight + 1;
          window.scrollTo({ top: targetPosition, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      }
    });
  });

  document.getElementById('back-to-top')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  /* ---------------- SCROLL REVEAL ---------------- */
  const revealEls = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
  );

  revealEls.forEach((el, index) => {
    el.style.transitionDelay = `${Math.min(index % 5, 4) * 60}ms`;
    revealObserver.observe(el);
  });

  /* ---------------- ACTIVE NAV HIGHLIGHTING ---------------- */
  const sections = document.querySelectorAll('section[id]');
  const idxLinks = document.querySelectorAll('.idx-link');

  const setActiveLink = (id) => {
    idxLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
    });
  };

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
  );

  sections.forEach((section) => sectionObserver.observe(section));

  /* ---------------- CUSTOM CURSOR ---------------- */
  const cursorDot = document.getElementById('cursor-dot');
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

  if (cursorDot && !isCoarsePointer) {
    let cursorX = 0, cursorY = 0;
    let dotX = 0, dotY = 0;

    window.addEventListener('mousemove', (e) => {
      cursorX = e.clientX;
      cursorY = e.clientY;
    });

    const animateCursor = () => {
      dotX += (cursorX - dotX) * 0.18;
      dotY += (cursorY - dotY) * 0.18;
      cursorDot.style.transform = `translate(${dotX}px, ${dotY}px)`;
      requestAnimationFrame(animateCursor);
    };
    animateCursor();

    document.querySelectorAll('.cursor-target').forEach((target) => {
      const fig = target.getAttribute('data-fig');

      target.addEventListener('mouseenter', () => {
        cursorDot.classList.add('is-active');
        if (fig) {
          cursorDot.innerHTML = `<span class="cursor-fig">${fig}</span>`;
        }
      });
      target.addEventListener('mouseleave', () => {
        cursorDot.classList.remove('is-active');
        cursorDot.innerHTML = '';
      });
    });
  }

  /* ---------------- PARALLAX (Inside the Studio bento tiles) ---------------- */
  const parallaxEls = document.querySelectorAll('[data-parallax]');

  if (parallaxEls.length && !prefersReducedMotion) {
    let parallaxTicking = false;

    const updateParallax = () => {
      const viewportH = window.innerHeight;

      parallaxEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const strength = parseFloat(el.getAttribute('data-parallax')) || 12;
        const progress = (rect.top + rect.height / 2 - viewportH / 2) / viewportH;
        const offset = progress * strength;
        const img = el.querySelector('img');
        if (img) {
          img.style.transform = `translateY(${offset}px) scale(1.12)`;
        }
      });
      parallaxTicking = false;
    };

    window.addEventListener('scroll', () => {
      if (!parallaxTicking) {
        window.requestAnimationFrame(updateParallax);
        parallaxTicking = true;
      }
    }, { passive: true });

    updateParallax();
  }

  /* ---------------- SIGNATURE LOOKS — PREV / NEXT CONTROLS ---------------- */
  const looksTrack = document.getElementById('looks-track');
  const looksPrev = document.getElementById('looks-prev');
  const looksNext = document.getElementById('looks-next');

  if (looksTrack && looksPrev && looksNext) {
    const scrollLooksBy = (direction) => {
      const card = looksTrack.querySelector('.look-card');
      if (!card) return;
      const gap = 4;
      const amount = card.getBoundingClientRect().width + gap;
      looksTrack.scrollBy({ left: direction * amount, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    };

    looksPrev.addEventListener('click', () => scrollLooksBy(-1));
    looksNext.addEventListener('click', () => scrollLooksBy(1));
  }

  /* ---------------- BUTTON / CARD MICRO-INTERACTIONS ---------------- */
  // Magnetic-ish nudge on primary buttons for a refined, tactile feel
  document.querySelectorAll('.btn-primary, .nav-book-btn').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      if (prefersReducedMotion || isCoarsePointer) return;
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.08}px, ${y * 0.18}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });

});
