/* =====================================================
   ZEEVOX STUDIO — main.js
   Interactions, Animations, Canvas Background
   ===================================================== */

'use strict';

/* ── CUSTOM CURSOR ── */
(function () {
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  let mx = -200, my = -200, rx = -200, ry = -200;
  let rafId;

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  document.addEventListener('mouseleave', () => { mx = -200; my = -200; });

  const interactEls = 'a, button, .filter-btn, .faq-q, .service-card, .portfolio-card, input, select, textarea, .slider-prev, .slider-next';

  function loop() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;

    dot.style.left  = mx + 'px';
    dot.style.top   = my + 'px';
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    rafId = requestAnimationFrame(loop);
  }
  loop();

  document.addEventListener('mouseover', e => {
    if (e.target.closest(interactEls)) ring.classList.add('hovered');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(interactEls)) ring.classList.remove('hovered');
  });
})();


/* ── CANVAS ANIMATED BACKGROUND ── */
(function () {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], animId;
  const NUM_PARTICLES = 80;
  const COLORS = ['#00d4ff', '#7b2fff', '#ff6ec7', '#2979ff'];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function rand(min, max) { return Math.random() * (max - min) + min; }

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x     = rand(0, W);
      this.y     = rand(0, H);
      this.r     = rand(0.5, 2.5);
      this.vx    = rand(-0.2, 0.2);
      this.vy    = rand(-0.3, -0.06);
      this.alpha = rand(0.1, 0.55);
      this.color = COLORS[Math.floor(rand(0, COLORS.length))];
      this.life  = 0;
      this.maxLife = rand(180, 480);
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.life++;
      if (this.life > this.maxLife || this.y < -20) this.reset();
    }
    draw() {
      ctx.save();
      const progress = this.life / this.maxLife;
      const a = this.alpha * (1 - Math.pow(progress, 2));
      ctx.globalAlpha = a;
      ctx.fillStyle   = this.color;
      ctx.shadowColor = this.color;
      ctx.shadowBlur  = 6;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < NUM_PARTICLES; i++) {
    const p = new Particle();
    p.life = Math.floor(rand(0, p.maxLife)); // stagger starts
    particles.push(p);
  }

  /* subtle moving gradient blobs */
  let t = 0;
  function drawBlobs() {
    const blobs = [
      { cx: 0.25, cy: 0.30, r: 0.32, color: 'rgba(0,212,255,0.028)',  ox: 0.04, oy: 0.03 },
      { cx: 0.75, cy: 0.65, r: 0.38, color: 'rgba(123,47,255,0.032)', ox: -0.03, oy: 0.04 },
      { cx: 0.50, cy: 0.15, r: 0.25, color: 'rgba(255,110,199,0.022)', ox: 0.05, oy: -0.02 },
    ];
    blobs.forEach(b => {
      const x = (b.cx + Math.sin(t * 0.0008 + b.ox * 20) * b.ox) * W;
      const y = (b.cy + Math.cos(t * 0.0006 + b.oy * 20) * b.oy) * H;
      const r = b.r * Math.min(W, H);
      const grd = ctx.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, b.color);
      grd.addColorStop(1, 'transparent');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
    });
  }

  /* subtle grid lines */
  function drawGrid() {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.018)';
    ctx.lineWidth   = 0.5;
    const step = 80;
    for (let x = 0; x < W; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.restore();
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    drawGrid();
    drawBlobs();
    particles.forEach(p => { p.update(); p.draw(); });
    t++;
    animId = requestAnimationFrame(frame);
  }
  frame();
})();


/* ── NAVBAR SCROLL ── */
(function () {
  const nav = document.getElementById('mainNav');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
})();


/* ── MOBILE NAV ── */
(function () {
  const burger = document.getElementById('navBurger');
  const links  = document.getElementById('navLinks');
  if (!burger || !links) return;

  burger.addEventListener('click', () => {
    const open = links.classList.toggle('mobile-open');
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  });

  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      links.classList.remove('mobile-open');
      burger.classList.remove('open');
    });
  });
})();


/* ── ACTIVE NAV LINK ON SCROLL ── */
(function () {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navLinks.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nav-link[href="#${e.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => obs.observe(s));
})();


/* ── REVEAL ON SCROLL ── */
(function () {
  const els = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const delay = e.target.dataset.delay ? parseInt(e.target.dataset.delay) : 0;
        setTimeout(() => e.target.classList.add('visible'), delay);
        obs.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -80px 0px' });
  els.forEach(el => obs.observe(el));
})();


/* ── COUNT-UP NUMBERS ── */
(function () {
  const nums = document.querySelectorAll('.stat-num');
  const obs  = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const el     = e.target;
        const target = parseInt(el.dataset.target);
        const dur    = 1600;
        const step   = 16;
        const steps  = dur / step;
        let   current = 0;
        const inc    = target / steps;
        const timer  = setInterval(() => {
          current += inc;
          if (current >= target) {
            current = target;
            clearInterval(timer);
          }
          el.textContent = Math.round(current);
        }, step);
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  nums.forEach(n => obs.observe(n));
})();


/* ── PORTFOLIO FILTER ── */
(function () {
  const btns  = document.querySelectorAll('.filter-btn');
  const items = document.querySelectorAll('.portfolio-item');
  if (!btns.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      items.forEach(item => {
        const cats = (item.dataset.cat || '').split(' ');
        const show = filter === 'all' || cats.includes(filter);
        item.classList.toggle('hidden', !show);
        item.style.opacity    = show ? '1'     : '0';
        item.style.transition = 'opacity 0.3s';
      });
    });
  });
})();


/* ── TESTIMONIALS SLIDER ── */
(function () {
  const slider = document.getElementById('testimonialsSlider');
  const prevBtn = document.getElementById('sliderPrev');
  const nextBtn = document.getElementById('sliderNext');
  const dotsEl  = document.getElementById('sliderDots');
  if (!slider) return;

  const cards = slider.querySelectorAll('.testimonial-card');
  let current = 0;
  let perView = 1;
  let total   = 0;
  let autoTimer;

  function calcPerView() {
    const w = window.innerWidth;
    if (w >= 1024) return 3;
    if (w >= 640)  return 2;
    return 1;
  }

  function init() {
    perView = calcPerView();
    total   = Math.ceil(cards.length / perView);
    if (current >= total) current = total - 1;
    renderDots();
    go(current);
  }

  function renderDots() {
    if (!dotsEl) return;
    dotsEl.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const d = document.createElement('button');
      d.className = 'slider-dot' + (i === current ? ' active' : '');
      d.setAttribute('aria-label', `Slide ${i + 1}`);
      d.addEventListener('click', () => go(i));
      dotsEl.appendChild(d);
    }
  }

  function go(idx) {
    current = (idx + total) % total;
    const cardW   = cards[0].offsetWidth;
    const gap     = 24;
    const offset  = current * perView * (cardW + gap);
    slider.style.transform = `translateX(-${offset}px)`;
    dotsEl && dotsEl.querySelectorAll('.slider-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  prevBtn && prevBtn.addEventListener('click', () => { go(current - 1); resetAuto(); });
  nextBtn && nextBtn.addEventListener('click', () => { go(current + 1); resetAuto(); });

  function startAuto() {
    autoTimer = setInterval(() => go(current + 1), 5000);
  }
  function resetAuto() {
    clearInterval(autoTimer);
    startAuto();
  }

  window.addEventListener('resize', init);
  init();
  startAuto();
})();


/* ── FAQ ACCORDION ── */
(function () {
  const items = document.querySelectorAll('.faq-item');
  items.forEach(item => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    if (!q || !a) return;

    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // close all
      items.forEach(i => {
        i.classList.remove('open');
        const ia = i.querySelector('.faq-a');
        if (ia) ia.style.maxHeight = '0';
      });
      // open clicked
      if (!isOpen) {
        item.classList.add('open');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });
})();


/* ── CONTACT FORM ── */
(function () {
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = 'Sending…';
    btn.disabled = true;

    // Simulate async submission
    setTimeout(() => {
      btn.style.display = 'none';
      success && success.classList.add('show');
      form.querySelectorAll('input, select, textarea').forEach(f => f.value = '');
    }, 1200);
  });
})();


/* ── SMOOTH ACTIVE LINK HIGHLIGHT ── */
(function () {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;
        const top  = target.getBoundingClientRect().top + window.scrollY - navH;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
})();


/* ── LOGO FALLBACK (if logo.png not found) ── */
(function () {
  document.querySelectorAll('.logo-img, .footer-logo').forEach(img => {
    img.addEventListener('error', function () {
      // Replace with SVG text logo
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 36" height="32">
        <defs>
          <linearGradient id="lg" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#00d4ff"/>
            <stop offset="50%" stop-color="#7b2fff"/>
            <stop offset="100%" stop-color="#ff6ec7"/>
          </linearGradient>
        </defs>
        <text y="28" font-family="Syne, sans-serif" font-weight="800" font-size="28"
              letter-spacing="-0.5" fill="white">ZEE</text>
        <text x="72" y="28" font-family="Syne, sans-serif" font-weight="800" font-size="28"
              letter-spacing="-0.5" fill="white">OX</text>
        <line x1="68" y1="4" x2="75" y2="32" stroke="url(#lg)" stroke-width="3" stroke-linecap="round"/>
      </svg>`;
      const blob = new Blob([svg], { type: 'image/svg+xml' });
      this.src   = URL.createObjectURL(blob);
    });
  });
})();


/* ── TILT EFFECT ON SERVICE CARDS ── */
(function () {
  const cards = document.querySelectorAll('.service-card, .portfolio-card');
  if (window.matchMedia('(hover: none)').matches) return;

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const x      = e.clientX - rect.left;
      const y      = e.clientY - rect.top;
      const cx     = rect.width  / 2;
      const cy     = rect.height / 2;
      const maxRot = 4;
      const rotY   = ((x - cx) / cx) * maxRot;
      const rotX   = -((y - cy) / cy) * maxRot;
      card.style.transform = `perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();
