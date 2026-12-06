/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║   4REAL-ESTATE — PREMIUM ANIMATION SYSTEM v1.0                 ║
 * ║   Drop this file into your site folder, then add:              ║
 * ║   <script src="4re-animations.js"></script>                    ║
 * ║   just before </body> on EVERY page.                           ║
 * ║                                                                 ║
 * ║   Also link the companion CSS:                                  ║
 * ║   <link rel="stylesheet" href="4re-animations.css">            ║
 * ║   inside <head> on every page.                                  ║
 * ╚══════════════════════════════════════════════════════════════════╝
 *
 * ANIMATION CATALOGUE
 * ─────────────────────────────────────────────────────────────────
 * 1.  Reduced-motion gate          — respects prefers-reduced-motion
 * 2.  Scroll reveal system         — .re-reveal, .re-reveal-left/right/scale
 * 3.  Staggered child reveals      — .re-stagger > children
 * 4.  Hero cinematic entrance      — runs once on page load
 * 5.  Navbar scroll behaviour      — shrink + gold accent on scroll
 * 6.  Property card hover reveal   — overlay slides up on hover
 * 7.  Button ripple effect         — click ripple on .re-btn-ripple
 * 8.  Idle button pulse            — soft bounce loop on primary CTAs
 * 9.  Form micro-interactions      — input focus lift + submit checkmark
 * 10. Skeleton loader              — .re-skeleton shimmer
 * 11. Section crossfade router     — tab / panel transitions
 * 12. Compass spin (index only)    — already in HTML, sync hook here
 * 13. Counter animation            — .re-counter[data-target]
 * 14. Parallax depth               — .re-parallax elements
 * 15. Page transition overlay      — gold sweep between pages
 * 16. Scroll progress bar          — thin gold line at top of viewport
 * 17. Chatbot launcher bounce      — idle bounce after 4s
 * 18. Mobile-safe guards           — simplified on < 768 px
 */

(function () {
  'use strict';

  /* ─────────────────────────────────────────────
     0. REDUCED-MOTION GATE
     Purpose: accessibility — honour OS preference
  ───────────────────────────────────────────── */
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Utility: run fn only if motion is allowed */
  function ifMotion(fn) { if (!REDUCED) fn(); }

  /* ─────────────────────────────────────────────
     SHARED CONSTANTS
  ───────────────────────────────────────────── */
  const GOLD      = '#c9a84c';
  const MIDNIGHT  = '#0a0e1a';
  const EASE_OUT  = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const EASE_BACK = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
  const isMobile  = () => window.innerWidth < 768;
  const isTablet  = () => window.innerWidth < 992;

  /* ─────────────────────────────────────────────
     1. SCROLL PROGRESS BAR
     Trigger : scroll
     Behavior: thin gold bar grows across top
     Easing  : linear
     Purpose : orientation — tells users how far
               through the page they are
  ───────────────────────────────────────────── */
  ifMotion(() => {
    const bar = document.createElement('div');
    bar.id = 're-progress-bar';
    bar.style.cssText = `
      position:fixed;top:0;left:0;height:2px;width:0%;
      background:linear-gradient(to right,${GOLD},#e8c97a);
      z-index:9999;transition:width 0.1s linear;
      box-shadow:0 0 8px rgba(201,168,76,0.6);
      pointer-events:none;
    `;
    document.body.prepend(bar);

    window.addEventListener('scroll', () => {
      const total  = document.documentElement.scrollHeight - window.innerHeight;
      const pct    = total > 0 ? (window.scrollY / total) * 100 : 0;
      bar.style.width = pct + '%';
    }, { passive: true });
  });

  /* ─────────────────────────────────────────────
     2. SCROLL REVEAL SYSTEM
     Trigger : IntersectionObserver (scroll)
     Classes :
       .re-reveal           → fade up
       .re-reveal-left      → fade from left
       .re-reveal-right     → fade from right
       .re-reveal-scale     → scale up from 0.92
       .re-reveal-slow      → same but 900ms
     Easing  : EASE_OUT
     Purpose : storytelling hierarchy — guide eye
               through content in reading order
  ───────────────────────────────────────────── */
  function initReveal() {
    const selectors = [
      '.re-reveal',
      '.re-reveal-left',
      '.re-reveal-right',
      '.re-reveal-scale',
      '.re-reveal-slow',
      /* also pick up existing .reveal class used across all pages */
      '.reveal'
    ].join(',');

    const items = document.querySelectorAll(selectors);
    if (!items.length) return;

    if (REDUCED) {
      items.forEach(el => el.classList.add('visible', 're-visible'));
      return;
    }

    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible', 're-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    items.forEach(el => obs.observe(el));
  }

  /* ─────────────────────────────────────────────
     3. STAGGERED CHILD REVEALS
     Trigger : IntersectionObserver on parent
     Behavior: children animate in sequence,
               each delayed by 120ms
     Purpose : property grid storytelling —
               cards appear like a dealt hand
  ───────────────────────────────────────────── */
  function initStagger() {
    if (REDUCED) return;

    const parents = document.querySelectorAll('.re-stagger');
    if (!parents.length) return;

    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const children = entry.target.children;
          Array.from(children).forEach((child, i) => {
            child.style.transitionDelay = (i * 0.12) + 's';
            child.classList.add('re-stagger-child-visible');
          });
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    parents.forEach(p => obs.observe(p));
  }

  /* ─────────────────────────────────────────────
     4. HERO CINEMATIC ENTRANCE
     Trigger : page load (once)
     Behavior: eyebrow → h1 → rule → h6 → CTAs
               each fades up 80ms apart
     Easing  : EASE_OUT 0.9s
     Purpose : first impression — cinematic
               reveal that commands attention
  ───────────────────────────────────────────── */
  function initHeroEntrance() {
    if (REDUCED) return;

    const hero = document.querySelector('.hero-section, .si-hero, .dg-hero, .off-hero, .art-hero, .quiz-hero, .about-hero, .youth-hero');
    if (!hero) return;

    const targets = hero.querySelectorAll(
      '.hero-eyebrow, h1, .hero-rule, h6, .hero-cta-primary, .hero-cta-secondary, ' +
      '.btn-gold, .btn-outline-w, [class*="hero-stat"]'
    );

    targets.forEach((el, i) => {
      el.style.opacity    = '0';
      el.style.transform  = 'translateY(32px)';
      el.style.transition = `opacity 0.9s ${EASE_OUT} ${i * 0.1}s, transform 0.9s ${EASE_OUT} ${i * 0.1}s`;
    });

    /* Small delay so the photo background loads first */
    requestAnimationFrame(() => {
      setTimeout(() => {
        targets.forEach(el => {
          el.style.opacity   = '1';
          el.style.transform = 'translateY(0)';
        });
      }, 200);
    });
  }

  /* ─────────────────────────────────────────────
     5. NAVBAR SCROLL BEHAVIOUR
     Trigger : scroll
     Behavior: navbar shrinks, gets stronger
               background + gold bottom border
     Timing  : instant (requestAnimationFrame)
     Purpose : clarity — persistent wayfinding
               without blocking content
  ───────────────────────────────────────────── */
  function initNavbarScroll() {
    const nav = document.querySelector('.navbar');
    if (!nav) return;

    let ticking = false;

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          if (window.scrollY > 60) {
            nav.style.padding        = '10px 0';
            nav.style.backdropFilter = 'blur(12px)';
            nav.style.borderBottom   = `1px solid rgba(201,168,76,0.35)`;
            nav.style.boxShadow      = '0 4px 32px rgba(10,14,26,0.6)';
          } else {
            nav.style.padding        = '16px 0';
            nav.style.backdropFilter = 'none';
            nav.style.borderBottom   = '1px solid rgba(201,168,76,0.15)';
            nav.style.boxShadow      = 'none';
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* ─────────────────────────────────────────────
     6. NAV LINK GLOW ON HOVER
     Trigger : mouseover / mouseleave
     Behavior: gold underline slides in from left
     Timing  : 250ms ease
     Purpose : brand reinforcement — every hover
               contact reminds of gold identity
  ───────────────────────────────────────────── */
  function initNavGlow() {
    if (REDUCED) return;

    document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
      link.style.position   = 'relative';
      link.style.transition = 'color 0.25s ease';

      const line = document.createElement('span');
      line.style.cssText = `
        position:absolute;bottom:-2px;left:50%;right:50%;
        height:1px;background:${GOLD};
        transition:left 0.25s ${EASE_OUT},right 0.25s ${EASE_OUT};
        box-shadow:0 0 6px rgba(201,168,76,0.6);
      `;
      link.appendChild(line);

      link.addEventListener('mouseenter', () => {
        line.style.left  = '0';
        line.style.right = '0';
      });
      link.addEventListener('mouseleave', () => {
        line.style.left  = '50%';
        line.style.right = '50%';
      });
    });
  }

  /* ─────────────────────────────────────────────
     7. PROPERTY CARD HOVER REVEAL
     Trigger : mouseenter / mouseleave on card
     Behavior: overlay panel slides up from
               bottom revealing price + CTA
     Timing  : 350ms cubic-bezier
     Purpose : conversion — surfaces key info
               (price, location, availability)
               exactly when interest peaks
  ───────────────────────────────────────────── */
  function initCardHoverReveal() {
    if (REDUCED || isMobile()) return;

    document.querySelectorAll('.prop-card, .strategy-card, .opp-card, .art-card').forEach(card => {
      /* Ensure card has relative positioning */
      const style = window.getComputedStyle(card);
      if (style.position === 'static') card.style.position = 'relative';
      card.style.overflow = 'hidden';

      /* Build reveal overlay */
      const overlay = document.createElement('div');
      overlay.className = 're-card-overlay';
      overlay.style.cssText = `
        position:absolute;bottom:0;left:0;right:0;
        background:linear-gradient(to top,rgba(10,14,26,0.97) 0%,rgba(10,14,26,0.85) 100%);
        border-top:2px solid ${GOLD};
        transform:translateY(100%);
        transition:transform 0.35s ${EASE_OUT};
        padding:18px 20px;
        z-index:10;
        pointer-events:none;
      `;

      /* Pull price and location from card if present */
      const priceEl    = card.querySelector('.prop-price, .market-yield');
      const locEl      = card.querySelector('.prop-location, .opp-tag, .strategy-tag');
      const titleEl    = card.querySelector('.prop-title, .opp-title, .strategy-title, .art-card-title');
      const linkEl     = card.querySelector('a[class*="view"], a[class*="link"], a[class*="enquire"]');

      const priceText  = priceEl  ? priceEl.innerText.trim()  : '';
      const locText    = locEl    ? locEl.innerText.trim()    : '';
      const ctaText    = linkEl   ? linkEl.innerText.trim()   : 'View Details →';
      const ctaHref    = linkEl   ? linkEl.getAttribute('href') : '#';

      overlay.innerHTML = `
        ${locText  ? `<div style="font-family:'DM Sans',sans-serif;font-size:.65rem;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:${GOLD};margin-bottom:4px;">${locText}</div>` : ''}
        ${priceText? `<div style="font-family:'Playfair Display',serif;font-size:1.1rem;font-weight:700;color:#ffffff;margin-bottom:10px;">${priceText}</div>` : ''}
        <a href="${ctaHref}" style="font-family:'DM Sans',sans-serif;font-size:.72rem;font-weight:600;letter-spacing:.12em;text-transform:uppercase;padding:8px 18px;background:${GOLD};color:${MIDNIGHT};text-decoration:none;display:inline-block;pointer-events:auto;">${ctaText}</a>
      `;

      card.appendChild(overlay);

      card.addEventListener('mouseenter', () => {
        overlay.style.transform = 'translateY(0)';
        card.style.transform    = 'translateY(-4px)';
        card.style.boxShadow    = '0 18px 56px rgba(10,14,26,0.2)';
      });
      card.addEventListener('mouseleave', () => {
        overlay.style.transform = 'translateY(100%)';
        card.style.transform    = '';
        card.style.boxShadow    = '';
      });
    });
  }

  /* ─────────────────────────────────────────────
     8. BUTTON RIPPLE EFFECT
     Trigger : click on .re-btn-ripple or any
               .btn-gold, .hero-cta-primary,
               .btn-cta-gold
     Behavior: circular ripple expands from
               click point and fades out
     Timing  : 600ms ease-out
     Purpose : tactile feedback — confirms
               the user's action was registered
  ───────────────────────────────────────────── */
  function initRipple() {
    if (REDUCED) return;

    const sel = '.re-btn-ripple, .btn-gold, .hero-cta-primary, .btn-cta-gold, .featured-read-btn, .sidebar-cta a';
    document.querySelectorAll(sel).forEach(btn => {
      btn.style.position = 'relative';
      btn.style.overflow = 'hidden';

      btn.addEventListener('click', function (e) {
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 2;
        const x    = e.clientX - rect.left - size / 2;
        const y    = e.clientY - rect.top  - size / 2;

        const ripple = document.createElement('span');
        ripple.style.cssText = `
          position:absolute;
          width:${size}px;height:${size}px;
          left:${x}px;top:${y}px;
          background:rgba(255,255,255,0.25);
          border-radius:50%;
          transform:scale(0);
          animation:reRipple 0.6s ease-out forwards;
          pointer-events:none;
          z-index:20;
        `;
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 700);
      });
    });
  }

  /* ─────────────────────────────────────────────
     9. IDLE BUTTON PULSE
     Trigger : idle (no interaction for 4s)
     Behavior: primary CTA buttons gently
               bounce to re-attract attention
     Timing  : 2s ease-in-out infinite
     Purpose : conversion nudge — re-engages
               hesitant visitors
  ───────────────────────────────────────────── */
  function initIdlePulse() {
    if (REDUCED || isMobile()) return;

    const btns = document.querySelectorAll('.hero-cta-primary, .btn-cta-primary, .featured-read-btn');
    if (!btns.length) return;

    let idleTimer;
    let pulsing = false;

    const startPulse = () => {
      if (pulsing) return;
      pulsing = true;
      btns.forEach(b => b.classList.add('re-idle-pulse'));
    };
    const stopPulse = () => {
      pulsing = false;
      btns.forEach(b => b.classList.remove('re-idle-pulse'));
      clearTimeout(idleTimer);
      idleTimer = setTimeout(startPulse, 4000);
    };

    idleTimer = setTimeout(startPulse, 4000);

    ['mousemove','keydown','scroll','click'].forEach(evt => {
      window.addEventListener(evt, stopPulse, { passive: true });
    });
  }

  /* ─────────────────────────────────────────────
     10. FORM MICRO-INTERACTIONS
     Trigger : focus (input), submit (form)
     Behavior:
       focus  → input lifts with gold border
       valid  → field gets subtle green tick
       submit → button morphs to checkmark
                then resets after 2.5s
     Timing  : 250ms ease
     Purpose : trust — real-time feedback
               reduces form abandonment
  ───────────────────────────────────────────── */
  function initFormMicro() {
    /* Input focus lift */
    document.querySelectorAll('input, textarea, select').forEach(input => {
      input.addEventListener('focus', () => {
        input.style.transition  = 'box-shadow 0.25s ease, border-color 0.25s ease, transform 0.25s ease';
        input.style.boxShadow   = `0 4px 20px rgba(201,168,76,0.18)`;
        input.style.borderColor = GOLD;
        input.style.transform   = 'translateY(-1px)';
      });
      input.addEventListener('blur', () => {
        input.style.boxShadow   = '';
        input.style.borderColor = '';
        input.style.transform   = '';
      });
    });

    /* Submit button morphs to checkmark */
    document.querySelectorAll('form').forEach(form => {
      const submitBtn = form.querySelector('button[type="submit"], input[type="submit"], .newsletter-btn');
      if (!submitBtn) return;

      const originalText = submitBtn.textContent || submitBtn.value;

      form.addEventListener('submit', function (e) {
        if (submitBtn.dataset.submitting) return;
        submitBtn.dataset.submitting = '1';

        const prev = submitBtn.textContent;
        submitBtn.textContent = '✓ Sent!';
        submitBtn.style.background = '#10b981';
        submitBtn.style.transform  = 'scale(1.05)';
        submitBtn.style.transition = 'all 0.3s ease';

        setTimeout(() => {
          submitBtn.textContent      = originalText;
          submitBtn.style.background = '';
          submitBtn.style.transform  = '';
          delete submitBtn.dataset.submitting;
        }, 2500);
      });
    });
  }

  /* ─────────────────────────────────────────────
     11. SKELETON LOADER
     Trigger : page load on .re-skeleton
     Behavior: shimmer sweep left→right
               disappears when content loads
     Timing  : 1.5s infinite
     Purpose : perceived performance —
               prevents jarring empty states
  ───────────────────────────────────────────── */
  function initSkeleton() {
    if (REDUCED) return;

    /* Auto-convert any .re-skeleton-wrap children */
    document.querySelectorAll('.re-skeleton-wrap').forEach(wrap => {
      Array.from(wrap.children).forEach(child => {
        child.classList.add('re-skeleton');
      });
    });
  }

  /* ─────────────────────────────────────────────
     12. COUNTER ANIMATION
     Trigger : IntersectionObserver
     Behavior: number counts up from 0
               to data-target value
     Timing  : 1.8s ease-out
     Purpose : trust / impact — animated
               stats feel credible and alive
     Usage   : <span class="re-counter"
                  data-target="120"
                  data-suffix="+">0</span>
  ───────────────────────────────────────────── */
  function initCounters() {
    if (REDUCED) return;

    const counters = document.querySelectorAll('.re-counter');
    if (!counters.length) return;

    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el     = entry.target;
        const target = parseFloat(el.dataset.target || el.innerText);
        const suffix = el.dataset.suffix || '';
        const prefix = el.dataset.prefix || '';
        const isFloat= String(target).includes('.');
        const dur    = 1800;
        const start  = performance.now();

        const tick = (now) => {
          const elapsed = now - start;
          const progress= Math.min(elapsed / dur, 1);
          /* Ease out quart */
          const ease   = 1 - Math.pow(1 - progress, 4);
          const value  = target * ease;
          el.textContent = prefix + (isFloat ? value.toFixed(1) : Math.floor(value)) + suffix;
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        obs.unobserve(el);
      });
    }, { threshold: 0.5 });

    counters.forEach(c => obs.observe(c));
  }

  /* ─────────────────────────────────────────────
     13. PARALLAX DEPTH
     Trigger : scroll
     Behavior: .re-parallax elements move at
               60% of scroll speed (depth)
     Timing  : requestAnimationFrame
     Purpose : cinematic depth on hero images
               and section backgrounds
     Usage   : add class="re-parallax" and
               data-speed="0.4" (optional)
  ───────────────────────────────────────────── */
  function initParallax() {
    if (REDUCED || isMobile()) return;

    const items = document.querySelectorAll('.re-parallax');
    if (!items.length) return;

    let ticking = false;

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const sy = window.scrollY;
          items.forEach(el => {
            const speed  = parseFloat(el.dataset.speed || 0.4);
            const rect   = el.getBoundingClientRect();
            const centre = rect.top + rect.height / 2;
            const offset = (window.innerHeight / 2 - centre) * speed;
            el.style.transform = `translateY(${offset}px)`;
            el.style.willChange = 'transform';
          });
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* ─────────────────────────────────────────────
     14. PAGE TRANSITION OVERLAY
     Trigger : click on internal <a> links
     Behavior: gold diagonal sweep covers
               screen → new page loads →
               sweep retreats
     Timing  : 400ms cubic-bezier
     Purpose : premium continuity — makes the
               site feel like a native app
  ───────────────────────────────────────────── */
  function initPageTransitions() {
    if (REDUCED || isMobile()) return;

    /* Build overlay */
    const overlay = document.createElement('div');
    overlay.id = 're-page-overlay';
    overlay.style.cssText = `
      position:fixed;inset:0;z-index:99998;
      background:${MIDNIGHT};
      transform:translateX(-100%);
      transition:transform 0.4s cubic-bezier(0.76,0,0.24,1);
      pointer-events:none;
    `;
    /* Gold edge sweep */
    const edge = document.createElement('div');
    edge.style.cssText = `
      position:absolute;top:0;right:0;width:3px;height:100%;
      background:linear-gradient(to bottom,transparent,${GOLD},transparent);
    `;
    overlay.appendChild(edge);
    document.body.appendChild(overlay);

    /* Sweep in on link click */
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a) return;
      const href = a.getAttribute('href');
      /* Only internal HTML pages, skip anchors / mailto / tel / external */
      if (!href || href.startsWith('#') || href.startsWith('mailto:') ||
          href.startsWith('tel:') || href.startsWith('http') ||
          a.target === '_blank') return;

      e.preventDefault();
      overlay.style.transform     = 'translateX(0)';
      overlay.style.pointerEvents = 'all';

      setTimeout(() => { window.location.href = href; }, 420);
    });

    /* Sweep out on new page load */
    window.addEventListener('pageshow', () => {
      overlay.style.transition = 'none';
      overlay.style.transform  = 'translateX(100%)';
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          overlay.style.transition = 'transform 0.4s cubic-bezier(0.76,0,0.24,1)';
          overlay.style.transform  = 'translateX(200%)';
        });
      });
    });
  }

  /* ─────────────────────────────────────────────
     15. SECTION PANEL CROSSFADE
     Trigger : tab click / panel switch
     Behavior: outgoing panel fades to 0,
               incoming fades to 1
               with a 20px slide up
     Timing  : 300ms ease
     Purpose : clarity — smooth mental model
               switch between content sections
  ───────────────────────────────────────────── */
  function initPanelCrossfade() {
    if (REDUCED) return;

    document.querySelectorAll('[data-bs-toggle="tab"]').forEach(trigger => {
      trigger.addEventListener('shown.bs.tab', (e) => {
        const targetId = e.target.getAttribute('data-bs-target') ||
                         e.target.getAttribute('href');
        const panel = document.querySelector(targetId);
        if (!panel) return;

        panel.style.opacity   = '0';
        panel.style.transform = 'translateY(16px)';
        panel.style.transition= `opacity 0.3s ease, transform 0.3s ${EASE_OUT}`;

        requestAnimationFrame(() => {
          panel.style.opacity   = '1';
          panel.style.transform = 'translateY(0)';
        });
      });
    });
  }

  /* ─────────────────────────────────────────────
     16. CHATBOT LAUNCHER IDLE BOUNCE
     Trigger : idle 4s after page load
     Behavior: launcher bounces softly
               stops on first interaction
     Timing  : 2s ease-in-out infinite
     Purpose : engagement — draws attention
               to the Riya chatbot without
               being intrusive
  ───────────────────────────────────────────── */
  function initChatbotBounce() {
    if (REDUCED) return;

    const launcher = document.getElementById('re-chat-launcher');
    if (!launcher) return;

    let bouncing = false;
    const startBounce = () => {
      if (bouncing) return;
      bouncing = true;
      launcher.classList.add('re-idle-bounce');
    };
    const stopBounce = () => {
      bouncing = false;
      launcher.classList.remove('re-idle-bounce');
    };

    setTimeout(startBounce, 4000);
    launcher.addEventListener('click', stopBounce);
    window.addEventListener('scroll', stopBounce, { passive: true, once: true });
  }

  /* ─────────────────────────────────────────────
     17. PROPERTY CARD SEQUENCE ANIMATION
     Trigger : scroll into view of grid parent
     Behavior: cards animate in as a
               cinematic sequence — each
               with a 150ms stagger
     Purpose : storytelling — Residential →
               Commercial → Student feels
               like a curated presentation
  ───────────────────────────────────────────── */
  function initPropertySequence() {
    if (REDUCED) return;

    const grids = document.querySelectorAll('.row.g-4, .re-prop-grid');
    if (!grids.length) return;

    grids.forEach(grid => {
      const cards = grid.querySelectorAll('.prop-card, .strategy-card, .opp-card, .art-card, .market-card, .testi-card, .value-card');
      if (!cards.length) return;

      cards.forEach((card, i) => {
        card.style.opacity    = '0';
        card.style.transform  = 'translateY(28px)';
        card.style.transition = `opacity 0.65s ${EASE_OUT} ${i * 0.15}s, transform 0.65s ${EASE_OUT} ${i * 0.15}s`;
      });

      const obs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            cards.forEach(card => {
              card.style.opacity   = '1';
              card.style.transform = 'translateY(0)';
            });
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 });

      obs.observe(grid);
    });
  }

  /* ─────────────────────────────────────────────
     18. SERVICE ICON MICRO-ANIMATION
     Trigger : scroll into view
     Behavior: icon wrapper does a subtle
               scale + rotate pulse once
     Timing  : 500ms EASE_BACK
     Purpose : delight — draws attention to
               service icons after text is read
  ───────────────────────────────────────────── */
  function initServiceIconPop() {
    if (REDUCED) return;

    const icons = document.querySelectorAll('.principle-icon, .market-icon, .service-icon, .why-icon, .resource-icon, .value-icon-wrap');
    if (!icons.length) return;

    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const icon = entry.target;
          icon.style.transition = `transform 0.5s ${EASE_BACK}`;
          icon.style.transform  = 'scale(1.2) rotate(8deg)';
          setTimeout(() => {
            icon.style.transform = 'scale(1) rotate(0deg)';
          }, 500);
          obs.unobserve(icon);
        }
      });
    }, { threshold: 0.8 });

    icons.forEach(i => obs.observe(i));
  }

  /* ─────────────────────────────────────────────
     19. SCANNING LOADER (Valuation / Availability)
     Usage: add class="re-scan-wrap" to any
            container while async content loads,
            remove when content arrives.
     Behavior: moving gold scan line sweeps down
     Purpose : perceived performance for any
               dynamic/loading content
  ───────────────────────────────────────────── */
  function initScanLoader() {
    /* Expose global API: 4RE.scan.start(el) / 4RE.scan.stop(el) */
    window['4RE'] = window['4RE'] || {};
    window['4RE'].scan = {
      start(el) {
        if (!el) return;
        el.style.position = 'relative';
        el.style.overflow = 'hidden';
        const line = document.createElement('div');
        line.className = 're-scan-line';
        line.style.cssText = `
          position:absolute;top:0;left:0;right:0;height:2px;
          background:linear-gradient(to right,transparent,${GOLD},transparent);
          animation:reScan 1.4s ease-in-out infinite;
          z-index:50;pointer-events:none;
        `;
        el.appendChild(line);
        el._reScanLine = line;
      },
      stop(el) {
        if (el && el._reScanLine) {
          el._reScanLine.remove();
          delete el._reScanLine;
        }
      }
    };
  }

  /* ─────────────────────────────────────────────
     20. FOCUS RING (Keyboard accessibility)
     Trigger : keyboard navigation (Tab)
     Behavior: gold focus ring appears on
               any focused element
     Purpose : accessibility — WCAG 2.1 AA
               high-contrast focus indicator
  ───────────────────────────────────────────── */
  function initFocusRing() {
    let usingKeyboard = false;

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        usingKeyboard = true;
        document.body.classList.add('re-keyboard-nav');
      }
    });
    window.addEventListener('mousedown', () => {
      usingKeyboard = false;
      document.body.classList.remove('re-keyboard-nav');
    });
  }

  /* ─────────────────────────────────────────────
     INITIALISE ALL SYSTEMS
  ───────────────────────────────────────────── */
  function init() {
    initReveal();
    initStagger();
    initHeroEntrance();
    initNavbarScroll();
    initNavGlow();
    initCardHoverReveal();
    initRipple();
    initIdlePulse();
    initFormMicro();
    initSkeleton();
    initCounters();
    initParallax();
    initPageTransitions();
    initPanelCrossfade();
    initChatbotBounce();
    initPropertySequence();
    initServiceIconPop();
    initScanLoader();
    initFocusRing();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
