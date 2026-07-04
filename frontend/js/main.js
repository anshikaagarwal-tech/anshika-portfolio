/* =================================================================
   ANSHIKA AGARWAL — PORTFOLIO — main.js
================================================================= */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------------------------------------------------------
     1. PAGE LOADER
  --------------------------------------------------------- */
  const loader = document.getElementById('loader');
  const loaderBarFill = loader.querySelector('.loader__bar-fill');
  window.addEventListener('load', () => {
    if (loaderBarFill && window.gsap) {
      gsap.to(loaderBarFill, { width: '100%', duration: 0.9, ease: 'power2.out' });
    } else if (loaderBarFill) {
      loaderBarFill.style.width = '100%';
    }
    setTimeout(() => {
      loader.classList.add('is-hidden');
      document.body.style.overflow = '';
      runEntranceAnimations();
    }, 900);
  });
  document.body.style.overflow = 'hidden';

  /* ---------------------------------------------------------
     2. CUSTOM CURSOR
  --------------------------------------------------------- */
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  let ringX = 0, ringY = 0, mouseX = 0, mouseY = 0;

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top = mouseY + 'px';
    });
    (function animateRing() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      cursorRing.style.left = ringX + 'px';
      cursorRing.style.top = ringY + 'px';
      requestAnimationFrame(animateRing);
    })();
    document.querySelectorAll('[data-cursor-hover]').forEach((el) => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('is-hover'));
    });
  }

  /* ---------------------------------------------------------
     3. SCROLL PROGRESS BAR
  --------------------------------------------------------- */
  const scrollProgress = document.getElementById('scrollProgress');
  function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });

  /* ---------------------------------------------------------
     4. NAV — scroll state, mobile burger, smooth close on click
  --------------------------------------------------------- */
  const nav = document.getElementById('nav');
  const navLinks = document.getElementById('navLinks');
  const navBurger = document.getElementById('navBurger');

  function onScroll() {
    nav.classList.toggle('is-scrolled', window.scrollY > 30);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  navBurger.addEventListener('click', () => {
    navLinks.classList.toggle('is-open');
    navBurger.classList.toggle('is-open');
  });
  navLinks.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      navLinks.classList.remove('is-open');
      navBurger.classList.remove('is-open');
    })
  );

  /* ---------------------------------------------------------
     5. THEME TOGGLE (light / dark)
  --------------------------------------------------------- */
  const themeToggle = document.getElementById('themeToggle');
  const body = document.body;
  const storedTheme = localStorageGet('theme');
  if (storedTheme) body.setAttribute('data-theme', storedTheme);

  themeToggle.addEventListener('click', () => {
    const next = body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    body.setAttribute('data-theme', next);
    localStorageSet('theme', next);
  });

  // Safe localStorage wrappers (artifact-safe / privacy-mode-safe)
  function localStorageGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function localStorageSet(key, val) {
    try { window.localStorage.setItem(key, val); } catch (e) { /* no-op */ }
  }

  /* ---------------------------------------------------------
     6. HERO TYPING ANIMATION
  --------------------------------------------------------- */
  const roles = ['AI/ML Engineer', 'Data Analyst', 'Software Developer', 'Future Data Scientist'];
  const typedEl = document.getElementById('typedRole');
  let roleIndex = 0, charIndex = 0, deleting = false;

  function typeLoop() {
    const current = roles[roleIndex];
    if (!deleting) {
      charIndex++;
      typedEl.textContent = current.slice(0, charIndex);
      if (charIndex === current.length) {
        deleting = true;
        return setTimeout(typeLoop, 1400);
      }
    } else {
      charIndex--;
      typedEl.textContent = current.slice(0, charIndex);
      if (charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
      }
    }
    setTimeout(typeLoop, deleting ? 35 : 65);
  }
  typeLoop();

  /* ---------------------------------------------------------
     7. GSAP SCROLL REVEALS
  --------------------------------------------------------- */
  function runEntranceAnimations() {
    if (!window.gsap) return;
    gsap.registerPlugin(ScrollTrigger);

    // Hero entrance
    gsap.timeline()
      .from('.hero__eyebrow', { y: 16, opacity: 0, duration: 0.6, ease: 'power3.out' })
      .from('.hero__name-line', { y: 60, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' }, '-=0.3')
      .from('.hero__role', { y: 16, opacity: 0, duration: 0.6 }, '-=0.4')
      .from('.hero__desc', { y: 16, opacity: 0, duration: 0.6 }, '-=0.4')
      .from('.hero__cta .btn', { y: 16, opacity: 0, duration: 0.5, stagger: 0.1 }, '-=0.4')
      .from('.hero__social a', { y: 10, opacity: 0, duration: 0.4, stagger: 0.06 }, '-=0.3')
      .from('.hero__portrait', { scale: 0.8, opacity: 0, duration: 0.8, ease: 'back.out(1.6)' }, '-=0.9');

    // Generic [data-reveal] elements
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        onEnter: () => el.classList.add('is-visible'),
      });
    });

    // Section headers + cards fade-up
    gsap.utils.toArray('.section__head').forEach((el) => {
      gsap.from(el, {
        scrollTrigger: { trigger: el, start: 'top 85%' },
        y: 30, opacity: 0, duration: 0.7, ease: 'power3.out',
      });
    });

    const groupSelectors = [
      '.trait-card', '.skill-card', '.project-card', '.ai-flow__step',
      '.ai-mini-card', '.exp-item', '.ach-card', '.github__card', '.timeline-item',
    ];
    groupSelectors.forEach((sel) => {
      const items = gsap.utils.toArray(sel);
      if (!items.length) return;
      gsap.from(items, {
        scrollTrigger: { trigger: items[0].closest('section') || items[0], start: 'top 80%' },
        y: 36, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out',
      });
    });

    // Skill bar fill trigger
    document.querySelectorAll('.skill-card').forEach((card) => {
      ScrollTrigger.create({
        trigger: card,
        start: 'top 85%',
        onEnter: () => card.classList.add('is-visible'),
      });
    });

    // Contact form reveal
    gsap.from('.contact__form', {
      scrollTrigger: { trigger: '.contact__grid', start: 'top 80%' },
      x: 30, opacity: 0, duration: 0.7, ease: 'power3.out',
    });
    gsap.from('.contact__info', {
      scrollTrigger: { trigger: '.contact__grid', start: 'top 80%' },
      x: -30, opacity: 0, duration: 0.7, ease: 'power3.out',
    });
  }

  if (prefersReducedMotion) {
    document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
    document.querySelectorAll('.skill-card').forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------------------------------------------------------
     8. DYNAMIC PROJECTS LOADING & FILTERING
  --------------------------------------------------------- */
  const API_BASE = window.PORTFOLIO_API_BASE || 'http://localhost:5000/api';
  const projectsGrid = document.getElementById('projectsGrid');
  
  const fallbackProjects = [
    {
      title: 'AI Loan Default Prediction System',
      description: 'Random Forest classifier predicting borrower default risk from financial and demographic features, with EDA-driven feature selection and a full evaluation suite (precision/recall/ROC-AUC).',
      category: 'ml',
      tags: ['Python', 'Pandas', 'Scikit-Learn', 'Random Forest', 'Matplotlib'],
      svgMarkup: '<svg viewBox="0 0 200 110"><polyline points="0,90 25,70 50,75 75,40 100,55 125,20 150,35 175,10 200,25" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
      demoUrl: '#',
      githubUrl: '#'
    },
    {
      title: 'E-Commerce Shopping Website',
      description: 'Responsive storefront with product catalog, cart logic and checkout flow — built mobile-first with vanilla JS and Bootstrap components.',
      category: 'web',
      tags: ['HTML', 'CSS', 'JavaScript', 'Bootstrap'],
      svgMarkup: '<svg viewBox="0 0 200 110"><rect x="10" y="15" width="80" height="80" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><rect x="105" y="15" width="85" height="35" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><rect x="105" y="60" width="85" height="35" rx="4" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
      demoUrl: '#',
      githubUrl: '#'
    },
    {
      title: 'Generative AI Interview Preparation Platform',
      description: 'LLM-powered mock-interview tool that generates role-specific questions, scores answers, and gives structured feedback using prompt-engineered chains.',
      category: 'ai',
      tags: ['LLMs', 'Prompt Engineering', 'Python'],
      svgMarkup: '<svg viewBox="0 0 200 110"><circle cx="40" cy="55" r="6"/><circle cx="100" cy="25" r="6"/><circle cx="100" cy="85" r="6"/><circle cx="160" cy="55" r="6"/><line x1="40" y1="55" x2="100" y2="25" stroke="currentColor" stroke-width="1.5"/><line x1="40" y1="55" x2="100" y2="85" stroke="currentColor" stroke-width="1.5"/><line x1="100" y1="25" x2="160" y2="55" stroke="currentColor" stroke-width="1.5"/><line x1="100" y1="85" x2="160" y2="55" stroke="currentColor" stroke-width="1.5"/></svg>',
      demoUrl: '#',
      githubUrl: '#'
    },
    {
      title: 'Secure Message Encryption & Decryption — Triple DES',
      description: 'CLI/GUI utility implementing Triple DES for confidential message exchange, covering key handling, padding schemes and round-trip verification.',
      category: 'security',
      tags: ['Cryptography', 'Python'],
      svgMarkup: '<svg viewBox="0 0 200 110"><rect x="70" y="40" width="60" height="45" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M82 40v-12a18 18 0 0136 0v12" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="100" cy="62" r="5"/></svg>',
      demoUrl: '#',
      githubUrl: '#'
    }
  ];

  function escapeHtml(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function renderProjects(projects) {
    if (!projectsGrid) return;
    
    // Clear loader/spinner
    projectsGrid.innerHTML = '';
    
    projects.forEach((p) => {
      const card = document.createElement('article');
      card.className = 'project-card';
      card.setAttribute('data-cat', p.category);
      
      const media = p.svgMarkup 
        ? p.svgMarkup 
        : `<img src="${p.imageUrl || 'assets/images/placeholder.jpg'}" alt="${escapeHtml(p.title)}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 4px;" />`;
        
      const tags = (p.tags || []).map(tag => `<span>${escapeHtml(tag)}</span>`).join('');
      
      const links = `
        ${p.demoUrl ? `<a href="${escapeHtml(p.demoUrl)}" class="card-link" data-cursor-hover target="_blank" rel="noopener">Live Demo →</a>` : ''}
        ${p.githubUrl ? `<a href="${escapeHtml(p.githubUrl)}" class="card-link" data-cursor-hover target="_blank" rel="noopener">GitHub →</a>` : ''}
      `;

      card.innerHTML = `
        <div class="project-card__media">
          <div class="project-card__screen ph-${p.category}" aria-hidden="true">
            ${media}
          </div>
        </div>
        <div class="project-card__body">
          <h3>${escapeHtml(p.title)}</h3>
          <p>${escapeHtml(p.description)}</p>
          <div class="project-card__tags">
            ${tags}
          </div>
          <div class="project-card__links">
            ${links}
          </div>
        </div>
      `;
      
      projectsGrid.appendChild(card);
    });

    // Setup tilt hover effects if any
    setupTiltHover();
    
    // Refresh ScrollTrigger so reveals work with the newly loaded content
    if (window.gsap && window.ScrollTrigger) {
      ScrollTrigger.refresh();
    }
  }

  function setupTiltHover() {
    // Custom cursor hover attach to new elements
    const cursorRing = document.getElementById('cursorRing');
    if (cursorRing) {
      document.querySelectorAll('[data-cursor-hover]').forEach((el) => {
        el.addEventListener('mouseenter', () => cursorRing.classList.add('is-hover'));
        el.addEventListener('mouseleave', () => cursorRing.classList.remove('is-hover'));
      });
    }
  }

  function initProjectFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        
        const filter = btn.dataset.filter;
        const projectCards = document.querySelectorAll('.project-card');
        
        projectCards.forEach((card) => {
          const match = filter === 'all' || card.dataset.cat === filter;
          card.classList.toggle('is-hidden', !match);
        });
      });
    });
  }

  async function loadProjects() {
    try {
      const res = await fetch(`${API_BASE}/projects`);
      if (!res.ok) throw new Error('API server unavailable');
      const result = await res.json();
      if (result.success && result.data && result.data.length > 0) {
        renderProjects(result.data);
      } else {
        renderProjects(fallbackProjects);
      }
    } catch (err) {
      console.warn('[projects] Load failed, utilizing fallback projects:', err.message);
      renderProjects(fallbackProjects);
    } finally {
      initProjectFilters();
    }
  }

  // Kickoff projects loading
  loadProjects();

  /* ---------------------------------------------------------
     9. CONTACT FORM — client validation + API submission
  --------------------------------------------------------- */
  const form = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const submitBtn = document.getElementById('contactSubmit');

  const validators = {
    name: (v) => v.trim().length >= 2 || 'Please enter your full name.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Please enter a valid email address.',
    subject: (v) => v.trim().length >= 3 || 'Subject must be at least 3 characters.',
    message: (v) => v.trim().length >= 10 || 'Message must be at least 10 characters.',
  };

  function setFieldError(field, message) {
    const fieldEl = form.querySelector(`#${field}`);
    if (!fieldEl) return;
    const wrapper = fieldEl.closest('.form-field');
    const errorEl = form.querySelector(`[data-error-for="${field}"]`);
    if (message) {
      wrapper.classList.add('has-error');
      errorEl.textContent = message;
    } else {
      wrapper.classList.remove('has-error');
      errorEl.textContent = '';
    }
  }

  function validateForm(data) {
    let valid = true;
    Object.keys(validators).forEach((field) => {
      const result = validators[field](data[field] || '');
      if (result !== true) {
        setFieldError(field, result);
        valid = false;
      } else {
        setFieldError(field, '');
      }
    });
    return valid;
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      formStatus.textContent = '';
      formStatus.className = 'form-status';

      const data = Object.fromEntries(new FormData(form).entries());

      // honeypot — silently "succeed" for bots without hitting the API
      if (data.company_website) {
        formStatus.textContent = 'Message sent. Thank you!';
        formStatus.classList.add('is-success');
        form.reset();
        return;
      }

      if (!validateForm(data)) {
        formStatus.textContent = 'Please fix the errors above.';
        formStatus.classList.add('is-error');
        return;
      }

      form.classList.add('is-loading');
      submitBtn.disabled = true;

      try {
        const res = await fetch(`${API_BASE}/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: data.name.trim(),
            email: data.email.trim(),
            subject: data.subject.trim(),
            message: data.message.trim(),
          }),
        });

        const result = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error(result.message || 'Something went wrong. Please try again.');
        }

        formStatus.textContent = "Message sent — I'll get back to you within 24–48 hours.";
        formStatus.classList.add('is-success');
        form.reset();
      } catch (err) {
        formStatus.textContent = err.message || 'Could not send message. Please email me directly.';
        formStatus.classList.add('is-error');
      } finally {
        form.classList.remove('is-loading');
        submitBtn.disabled = false;
      }
    });

    // live-clear errors as the user types
    ['name', 'email', 'subject', 'message'].forEach((field) => {
      const el = document.getElementById(field);
      if (el) {
        el.addEventListener('input', () => setFieldError(field, ''));
      }
    });
  }
})();
