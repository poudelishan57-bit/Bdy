/* =========================================================
   BIRTHDAY WEBSITE — SCRIPT
   Vanilla JS, no dependencies. Organized into small modules
   that each own one feature, initialized from init() at the
   bottom of the file.
   ========================================================= */

(() => {
  'use strict';

  /* ---------- Small utilities ---------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const rand = (min, max) => Math.random() * (max - min) + min;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================
     PRELOADER
     ========================================================= */
  function initPreloader() {
    const preloader = $('#preloader');
    const fill = $('#preloaderFill');
    const percentEl = $('#preloaderPercent');
    const heartsWrap = $('#preloaderHearts');

    // floating hearts inside the preloader
    for (let i = 0; i < 10; i++) {
      const h = document.createElement('span');
      h.textContent = '❤';
      h.style.left = rand(0, 100) + '%';
      h.style.animationDelay = rand(0, 3.5) + 's';
      h.style.fontSize = rand(10, 20) + 'px';
      heartsWrap.appendChild(h);
    }

    let progress = 0;
    const tick = () => {
      // ease toward 100, slowing near the end for a premium feel
      progress += (100 - progress) * 0.09 + rand(0.4, 1.2);
      if (progress > 100) progress = 100;
      fill.style.width = progress + '%';
      percentEl.textContent = Math.round(progress) + '%';

      if (progress >= 100) {
        setTimeout(() => {
          preloader.classList.add('hide');
          document.body.style.overflow = '';
          playIntroSequence();
        }, 350);
        return;
      }
      requestAnimationFrame(() => setTimeout(tick, 16));
    };

    document.body.style.overflow = 'hidden';
    // Give real content a tick to lay out before animating
    requestAnimationFrame(() => setTimeout(tick, 16));
  }

  function playIntroSequence() {
    const frame = $('#heroFrameWrap');
    const text = $('.hero-text');
    if (frame) { frame.style.opacity = '0'; frame.style.transform = 'translateY(30px) scale(0.9)'; }
    if (text) { text.style.opacity = '0'; text.style.transform = 'translateY(20px)'; }
    requestAnimationFrame(() => {
      if (frame) {
        frame.style.transition = 'opacity 1.1s cubic-bezier(0.22,1,0.36,1), transform 1.1s cubic-bezier(0.22,1,0.36,1)';
        frame.style.opacity = '1';
        frame.style.transform = 'translateY(0) scale(1)';
      }
      if (text) {
        setTimeout(() => {
          text.style.transition = 'opacity 1s cubic-bezier(0.22,1,0.36,1), transform 1s cubic-bezier(0.22,1,0.36,1)';
          text.style.opacity = '1';
          text.style.transform = 'translateY(0)';
          typeTitle();
        }, 350);
      } else {
        typeTitle();
      }
    });
  }

  /* =========================================================
     TYPING ANIMATION FOR HERO TITLE
     ========================================================= */
  function typeTitle() {
    const el = $('#typedTitle');
    if (!el) return;
    const full = 'Happy Birthday My Love ❤️';
    if (prefersReducedMotion) { el.textContent = full; return; }
    let i = 0;
    const step = () => {
      el.textContent = full.slice(0, i);
      i++;
      if (i <= full.length) {
        setTimeout(step, 55);
      }
    };
    step();
  }

  /* =========================================================
     CUSTOM CURSOR
     ========================================================= */
  function initCursor() {
    if (window.matchMedia('(hover: none)').matches) return;
    const glow = $('#cursorGlow');
    const dot = $('#cursorDot');
    let gx = window.innerWidth / 2, gy = window.innerHeight / 2;
    let dx = gx, dy = gy;
    let tx = gx, ty = gy;

    window.addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; });

    function raf() {
      // glow lags slightly for a soft trailing feel
      gx += (tx - gx) * 0.12;
      gy += (ty - gy) * 0.12;
      dx += (tx - dx) * 0.35;
      dy += (ty - dy) * 0.35;
      glow.style.transform = `translate(${gx}px, ${gy}px)`;
      dot.style.transform = `translate(${dx}px, ${dy}px)`;
      requestAnimationFrame(raf);
    }
    raf();

    // hover state on interactive elements
    $$('a, button, .gallery-item, .letter, .flame, .timeline-card').forEach(el => {
      el.addEventListener('mouseenter', () => dot.classList.add('hovering'));
      el.addEventListener('mouseleave', () => dot.classList.remove('hovering'));
    });

    // click ripple
    window.addEventListener('mousedown', (e) => {
      const ripple = document.createElement('div');
      ripple.className = 'click-ripple';
      ripple.style.left = e.clientX + 'px';
      ripple.style.top = e.clientY + 'px';
      document.body.appendChild(ripple);
      setTimeout(() => ripple.remove(), 750);
    });

    // magnetic buttons
    $$('.love-btn, .music-btn, .gallery-arrow').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const mx = e.clientX - r.left - r.width / 2;
        const my = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${mx * 0.18}px, ${my * 0.25}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }

  /* =========================================================
     AMBIENT BACKGROUND CANVAS
     stars, fireflies, tiny hearts, drifting particles
     ========================================================= */
  function initBackgroundCanvas() {
    const canvas = $('#bgCanvas');
    const ctx = canvas.getContext('2d');
    let w, h, particles = [];

    function makeParticles() {
      particles = [];
      const count = Math.min(90, Math.floor((w * h) / 26000));
      for (let i = 0; i < count; i++) {
        const kind = Math.random() < 0.5 ? 'star' : (Math.random() < 0.7 ? 'firefly' : 'heart');
        particles.push({
          kind,
          x: rand(0, w),
          y: rand(0, h),
          r: kind === 'heart' ? rand(4, 9) : rand(0.6, 2.2),
          speed: rand(0.05, 0.25),
          drift: rand(-0.15, 0.15),
          alpha: rand(0.25, 0.9),
          twinkleSpeed: rand(0.01, 0.04),
          phase: rand(0, Math.PI * 2),
        });
      }
    }

    function drawHeart(x, y, size, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ff9ec4';
      ctx.translate(x, y);
      ctx.beginPath();
      const s = size / 10;
      ctx.moveTo(0, 3 * s);
      ctx.bezierCurveTo(-6 * s, -3 * s, -3 * s, -7 * s, 0, -3 * s);
      ctx.bezierCurveTo(3 * s, -7 * s, 6 * s, -3 * s, 0, 3 * s);
      ctx.fill();
      ctx.restore();
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.phase += p.twinkleSpeed;
        p.y -= p.speed;
        p.x += p.drift;
        if (p.y < -20) { p.y = h + 20; p.x = rand(0, w); }
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;

        const twinkle = 0.5 + Math.sin(p.phase) * 0.5;
        const drawY = p.y;
        const alpha = p.alpha * (0.4 + twinkle * 0.6);

        if (p.kind === 'heart') {
          drawHeart(p.x, drawY, p.r, alpha * 0.7);
        } else if (p.kind === 'firefly') {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = '#ffe4a8';
          ctx.shadowColor = '#ffe4a8';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(p.x, drawY, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(p.x, drawY, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      requestAnimationFrame(frame);
    }

    // Canvas is position:fixed in CSS, so particles are drawn in viewport
    // space (not full document space) — cheaper and always fills the screen.
    function resizeToViewport() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      makeParticles();
    }

    resizeToViewport();
    window.addEventListener('resize', resizeToViewport);

    if (!prefersReducedMotion) frame();
  }

  /* =========================================================
     HERO DECORATIVE HEARTS & STARS (DOM based, lightweight)
     ========================================================= */
  function initHeroDecor() {
    const heartsWrap = $('.hero-hearts');
    const starsWrap = $('.hero-stars');
    if (heartsWrap) {
      for (let i = 0; i < 16; i++) {
        const s = document.createElement('span');
        s.textContent = '❤';
        s.style.left = rand(0, 100) + '%';
        s.style.fontSize = rand(8, 20) + 'px';
        s.style.animationDuration = rand(6, 12) + 's';
        s.style.animationDelay = rand(0, 8) + 's';
        heartsWrap.appendChild(s);
      }
    }
    if (starsWrap) {
      for (let i = 0; i < 40; i++) {
        const s = document.createElement('span');
        s.style.left = rand(0, 100) + '%';
        s.style.top = rand(0, 100) + '%';
        s.style.animationDelay = rand(0, 3) + 's';
        starsWrap.appendChild(s);
      }
    }
  }

  /* =========================================================
     PARALLAX / 3D TILT ON HERO FRAME
     ========================================================= */
  function initHeroTilt() {
    const wrap = $('#heroFrameWrap');
    const frame = $('#heroFrame');
    if (!wrap || !frame || prefersReducedMotion) return;
    window.addEventListener('mousemove', (e) => {
      const relX = (e.clientX / window.innerWidth) - 0.5;
      const relY = (e.clientY / window.innerHeight) - 0.5;
      frame.style.transform = `rotateY(${relX * 16}deg) rotateX(${-relY * 16}deg)`;
    });
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      wrap.style.transform = `translateY(${y * 0.25}px)`;
    }, { passive: true });
  }

  /* =========================================================
     SCROLL REVEAL (IntersectionObserver)
     ========================================================= */
  function initScrollReveal() {
    const items = $$('.reveal-child');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -60px 0px' });
    items.forEach(item => observer.observe(item));
  }

  /* =========================================================
     SCROLL INDICATOR CLICK
     ========================================================= */
  function initScrollIndicator() {
    const btn = $('#scrollIndicator');
    if (!btn) return;
    btn.addEventListener('click', () => {
      $('#counter')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* =========================================================
     LOVE COUNTER — live days/hours/min/sec since a fixed date
     ========================================================= */
  function initLoveCounter() {
    const startDate = new Date('2026-08-01T00:00:00');
    const els = {
      days: $('#cDays'), hours: $('#cHours'), minutes: $('#cMinutes'), seconds: $('#cSeconds')
    };
    if (!els.days) return;

    function update() {
      const now = new Date();
      let diff = Math.max(0, now - startDate);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      animateNumber(els.days, days);
      animateNumber(els.hours, hours);
      animateNumber(els.minutes, minutes);
      animateNumber(els.seconds, seconds);
    }

    function animateNumber(el, value) {
      const str = String(value);
      if (el.textContent !== str) {
        el.textContent = str;
        el.style.transform = 'scale(1.18)';
        el.style.transition = 'transform 0.25s ease-out';
        requestAnimationFrame(() => { el.style.transform = 'scale(1)'; });
      }
    }

    update();
    setInterval(update, 1000);
  }

  /* =========================================================
     3D GALLERY CAROUSEL
     ========================================================= */
  function initGallery() {
    const items = $$('.gallery-item');
    const leftBtn = $('#galLeft');
    const rightBtn = $('#galRight');
    if (!items.length) return;
    let active = 0;

    function layout() {
      const total = items.length;
      items.forEach((item, i) => {
        // wrap offset to the shortest path around the carousel
        let offset = i - active;
        if (offset > total / 2) offset -= total;
        if (offset < -total / 2) offset += total;

        const abs = Math.abs(offset);
        const x = offset * 190;
        const z = -abs * 160;
        const rotY = offset * -32;
        const scale = 1 - abs * 0.18;
        const opacity = abs > 2 ? 0 : 1 - abs * 0.28;

        item.style.transform = `translateX(${x}px) translateZ(${z}px) rotateY(${rotY}deg) scale(${Math.max(scale, 0.5)})`;
        item.style.opacity = opacity;
        item.style.zIndex = String(100 - abs);
        item.style.pointerEvents = abs > 2 ? 'none' : 'auto';
      });
    }

    function next() { active = (active + 1) % items.length; layout(); }
    function prev() { active = (active - 1 + items.length) % items.length; layout(); }

    rightBtn?.addEventListener('click', next);
    leftBtn?.addEventListener('click', prev);

    items.forEach((item, i) => {
      item.addEventListener('click', () => {
        if (i !== active) { active = i; layout(); return; }
        openPhotoModal(item.querySelector('img'));
      });
    });

    // autoplay, pausing on interaction
    let autoTimer = setInterval(next, 4500);
    const galleryWrap = $('#gallery3d');
    galleryWrap?.addEventListener('mouseenter', () => clearInterval(autoTimer));
    galleryWrap?.addEventListener('mouseleave', () => { autoTimer = setInterval(next, 4500); });

    // touch swipe support, so the carousel works naturally on phones
    if (galleryWrap) {
      let touchStartX = 0;
      let touchStartY = 0;
      let swiped = false;

      galleryWrap.addEventListener('touchstart', (e) => {
        clearInterval(autoTimer);
        const t = e.changedTouches[0];
        touchStartX = t.clientX;
        touchStartY = t.clientY;
        swiped = false;
      }, { passive: true });

      galleryWrap.addEventListener('touchmove', (e) => {
        const t = e.changedTouches[0];
        const dx = t.clientX - touchStartX;
        const dy = t.clientY - touchStartY;
        // only claim the gesture as a swipe once horizontal intent is clear,
        // so vertical page scrolling still works normally
        if (!swiped && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) {
          swiped = true;
        }
      }, { passive: true });

      galleryWrap.addEventListener('touchend', (e) => {
        const t = e.changedTouches[0];
        const dx = t.clientX - touchStartX;
        if (swiped && Math.abs(dx) > 40) {
          if (dx < 0) next(); else prev();
        }
        autoTimer = setInterval(next, 4500);
      });
    }

    layout();
  }

  function openPhotoModal(imgEl) {
    if (!imgEl || imgEl.style.display === 'none') return;
    const modal = $('#photoModal');
    const modalImg = $('#modalImg');
    modalImg.src = imgEl.src;
    modalImg.alt = imgEl.alt;
    modal.classList.add('open');
  }

  function initPhotoModal() {
    const modal = $('#photoModal');
    const closeBtn = $('#modalClose');
    if (!modal) return;
    closeBtn.addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') modal.classList.remove('open'); });
  }

  /* =========================================================
     LETTER OPEN / CLOSE
     ========================================================= */
  function initLetter() {
    const letter = $('#letterEl');
    if (!letter) return;
    letter.setAttribute('tabindex', '0');
    letter.setAttribute('role', 'button');
    letter.setAttribute('aria-expanded', 'false');
    const toggle = () => {
      const open = letter.classList.toggle('open');
      letter.setAttribute('aria-expanded', String(open));
    };
    letter.addEventListener('click', toggle);
    letter.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  }

  /* =========================================================
     ROTATING ROMANTIC QUOTES
     ========================================================= */
  function initQuotes() {
    const el = $('#quoteText');
    if (!el) return;
    const quotes = [
      'You are my today and all of my tomorrows.',
      'In a sea of people, my eyes will always search for you.',
      'You are the poem I never knew how to write.',
      'Every love story is beautiful, but ours is my favorite.',
      'With you, I found a home I never knew I was searching for.',
      'You make ordinary moments feel like magic.'
    ];
    let i = 0;
    el.textContent = quotes[0];
    setInterval(() => {
      el.classList.add('fading');
      setTimeout(() => {
        i = (i + 1) % quotes.length;
        el.textContent = quotes[i];
        el.classList.remove('fading');
      }, 500);
    }, 4200);
  }

  /* =========================================================
     LOVE BUTTON — hearts, confetti, fireworks, popup
     ========================================================= */
  function initLoveButton() {
    const btn = $('#loveBtn');
    const popup = $('#celebrationPopup');
    if (!btn) return;
    let triggered = false;

    btn.addEventListener('click', () => {
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      burstHearts(cx, cy);
      burstConfetti(cx, cy);
      launchFireworks(3);

      popup.classList.add('show');
      setTimeout(() => popup.classList.remove('show'), 2200);

      document.body.classList.add('glow-pulse');
      setTimeout(() => document.body.classList.remove('glow-pulse'), 900);

      if (!triggered) {
        triggered = true;
        unlockSurprise();
      }
    });
  }

  function unlockSurprise() {
    const surprise = $('#surprise');
    if (!surprise) return;
    surprise.classList.add('unlocked');
    initBalloons();
    initSurpriseStars();
    setTimeout(() => {
      surprise.scrollIntoView({ behavior: 'smooth', block: 'start' });
      launchFireworks(6);
    }, 700);
  }

  function initBalloons() {
    const wrap = $('#surpriseBalloons');
    if (!wrap || wrap.dataset.done) return;
    wrap.dataset.done = 'true';
    const colors = ['#ff9ec4', '#f3d29a', '#d9c7f5', '#bcd8f7', '#e8a598'];
    for (let i = 0; i < 14; i++) {
      const b = document.createElement('div');
      b.className = 'balloon';
      b.style.left = rand(2, 92) + '%';
      b.style.background = `radial-gradient(circle at 35% 30%, #fff, ${colors[i % colors.length]})`;
      b.style.animationDuration = rand(9, 16) + 's';
      b.style.animationDelay = rand(0, 8) + 's';
      wrap.appendChild(b);
    }
  }

  function initSurpriseStars() {
    const wrap = $('.surprise-stars');
    if (!wrap || wrap.dataset.done) return;
    wrap.dataset.done = 'true';
    for (let i = 0; i < 30; i++) {
      const s = document.createElement('span');
      s.style.left = rand(0, 100) + '%';
      s.style.top = rand(0, 100) + '%';
      s.style.animationDelay = rand(0, 3) + 's';
      wrap.appendChild(s);
    }
  }

  /* ---------- Floating heart burst (DOM based) ---------- */
  function burstHearts(x, y) {
    const count = prefersReducedMotion ? 6 : 22;
    for (let i = 0; i < count; i++) {
      const h = document.createElement('div');
      h.textContent = '❤';
      h.style.position = 'fixed';
      h.style.left = x + 'px';
      h.style.top = y + 'px';
      h.style.fontSize = rand(12, 26) + 'px';
      h.style.color = ['#ff9ec4', '#e8a598', '#d9c7f5'][i % 3];
      h.style.zIndex = '7100';
      h.style.pointerEvents = 'none';
      h.style.textShadow = '0 0 10px rgba(255,158,196,0.7)';
      document.body.appendChild(h);

      const angle = rand(0, Math.PI * 2);
      const dist = rand(80, 220);
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 60;

      h.animate([
        { transform: 'translate(0,0) scale(0.6) rotate(0deg)', opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(1.1) rotate(${rand(-40, 40)}deg)`, opacity: 0 }
      ], { duration: rand(1000, 1700), easing: 'cubic-bezier(0.22,1,0.36,1)' }).onfinish = () => h.remove();
    }
  }

  /* ---------- Confetti (physics-based, canvas) ---------- */
  const fxCanvas = () => $('#fxCanvas');
  let fxCtx = null;
  let fxParticles = [];
  let fxRunning = false;

  function ensureFxCanvas() {
    const canvas = fxCanvas();
    if (!canvas) return null;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    if (!fxCtx) fxCtx = canvas.getContext('2d');
    return canvas;
  }

  function burstConfetti(x, y) {
    const canvas = ensureFxCanvas();
    if (!canvas) return;
    const colors = ['#ff9ec4', '#f3d29a', '#d9c7f5', '#bcd8f7', '#e8a598', '#ffffff'];
    const count = prefersReducedMotion ? 20 : 90;
    for (let i = 0; i < count; i++) {
      fxParticles.push({
        type: 'confetti',
        x, y,
        vx: rand(-6, 6),
        vy: rand(-9, -2),
        gravity: 0.22,
        size: rand(4, 8),
        color: colors[Math.floor(rand(0, colors.length))],
        rotation: rand(0, Math.PI * 2),
        vr: rand(-0.3, 0.3),
        life: 0,
        maxLife: rand(70, 120),
        shape: Math.random() < 0.5 ? 'rect' : 'circle'
      });
    }
    runFxLoop();
  }

  function launchFireworks(count) {
    const canvas = ensureFxCanvas();
    if (!canvas) return;
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const x = rand(canvas.width * 0.15, canvas.width * 0.85);
        const y = rand(canvas.height * 0.15, canvas.height * 0.5);
        spawnFireworkBurst(x, y);
      }, i * 380);
    }
  }

  function spawnFireworkBurst(x, y) {
    const colors = ['#ff9ec4', '#ffe4a8', '#d9c7f5', '#bcd8f7', '#fff'];
    const color = colors[Math.floor(rand(0, colors.length))];
    const count = prefersReducedMotion ? 16 : 46;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const speed = rand(2, 6);
      fxParticles.push({
        type: 'firework',
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.05,
        size: rand(1.5, 3),
        color,
        life: 0,
        maxLife: rand(50, 80),
        drag: 0.97
      });
    }
    runFxLoop();
  }

  function runFxLoop() {
    if (fxRunning) return;
    fxRunning = true;
    const canvas = ensureFxCanvas();
    const ctx = fxCtx;

    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      fxParticles = fxParticles.filter(p => p.life < p.maxLife);

      for (const p of fxParticles) {
        p.life++;
        p.vy += p.gravity;
        if (p.drag) { p.vx *= p.drag; p.vy *= p.drag; }
        p.x += p.vx;
        p.y += p.vy;
        const lifeRatio = 1 - p.life / p.maxLife;

        if (p.type === 'confetti') {
          p.rotation += p.vr;
          ctx.save();
          ctx.globalAlpha = Math.max(lifeRatio, 0);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          if (p.shape === 'rect') {
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        } else {
          ctx.save();
          ctx.globalAlpha = Math.max(lifeRatio, 0);
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (fxParticles.length > 0) {
        requestAnimationFrame(step);
      } else {
        fxRunning = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(step);
  }

  window.addEventListener('resize', () => {
    const canvas = fxCanvas();
    if (canvas) { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  });

  /* =========================================================
     CAKE — click candles to blow them out
     ========================================================= */
  function initCake() {
    const flames = $$('.flame');
    const smokeWrap = $('#cakeSmoke');
    const hint = $('#cakeHint');
    const wish = $('#cakeWish');
    if (!flames.length) return;
    let blownCount = 0;

    flames.forEach(flame => {
      flame.setAttribute('tabindex', '0');
      flame.setAttribute('role', 'button');
      flame.setAttribute('aria-label', 'Blow out candle');
      const blow = () => {
        if (flame.classList.contains('out')) return;
        flame.classList.add('out');
        spawnSmoke(flame, smokeWrap);
        blownCount++;
        if (blownCount === flames.length) {
          hint.textContent = 'your wish has been made ✨';
          wish.textContent = 'Happy Birthday, Monika 🎉';
          launchFireworks(4);
          burstHearts(window.innerWidth / 2, window.innerHeight / 2);
        }
      };
      flame.addEventListener('click', blow);
      flame.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); blow(); } });
    });
  }

  function spawnSmoke(flame, wrap) {
    const rect = flame.getBoundingClientRect();
    const cakeRect = wrap.parentElement.getBoundingClientRect();
    const x = rect.left - cakeRect.left + rect.width / 2;
    const y = rect.top - cakeRect.top;
    for (let i = 0; i < 6; i++) {
      const puff = document.createElement('div');
      puff.className = 'smoke-puff';
      puff.style.left = x + rand(-4, 4) + 'px';
      puff.style.top = y + 'px';
      puff.style.animationDelay = (i * 0.08) + 's';
      wrap.appendChild(puff);
      setTimeout(() => puff.remove(), 2000);
    }
  }

  /* =========================================================
     FINAL SCENE — reveal message lines + glowing heart
     ========================================================= */
  function initFinalScene() {
    const scene = $('#finalScene');
    const heart = $('#finalHeart');
    const lines = $$('#finalMessage p');
    if (!scene) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          heart.classList.add('show');
          lines.forEach((line, i) => {
            setTimeout(() => line.classList.add('in-view'), 400 + i * 450);
          });
          observer.disconnect();
        }
      });
    }, { threshold: 0.4 });
    observer.observe(scene);

    // fireflies
    const fireflyWrap = $('.final-fireflies');
    if (fireflyWrap) {
      for (let i = 0; i < 20; i++) {
        const s = document.createElement('span');
        s.style.left = rand(0, 100) + '%';
        s.style.top = rand(0, 100) + '%';
        s.style.animationDelay = rand(0, 6) + 's';
        s.style.animationDuration = rand(5, 9) + 's';
        fireflyWrap.appendChild(s);
      }
    }
  }

  /* =========================================================
     FOOTER FLOATING HEARTS
     ========================================================= */
  function initFooterHearts() {
    const wrap = $('.footer-hearts');
    if (!wrap) return;
    for (let i = 0; i < 10; i++) {
      const s = document.createElement('span');
      s.textContent = '❤';
      s.style.left = rand(0, 100) + '%';
      s.style.fontSize = rand(8, 16) + 'px';
      s.style.animationDelay = rand(0, 6) + 's';
      wrap.appendChild(s);
    }
  }

  /* =========================================================
     MUSIC TOGGLE — safe if no audio file present
     ========================================================= */
  function initMusic() {
    const btn = $('#musicBtn');
    const audio = $('#bgAudio');
    if (!btn || !audio) return;
    btn.classList.add('paused');
    let playing = false;

    btn.addEventListener('click', () => {
      if (!playing) {
        audio.play().then(() => {
          playing = true;
          btn.classList.remove('paused');
        }).catch(() => {
          // No audio source available yet — fail silently, no console errors surfaced to user
          btn.classList.add('paused');
        });
      } else {
        audio.pause();
        playing = false;
        btn.classList.add('paused');
      }
    });

    audio.addEventListener('error', () => {
      btn.classList.add('paused');
    }, true);
  }

  /* =========================================================
     INIT
     ========================================================= */
  function init() {
    initPreloader();
    initCursor();
    initBackgroundCanvas();
    initHeroDecor();
    initHeroTilt();
    initScrollReveal();
    initScrollIndicator();
    initLoveCounter();
    initGallery();
    initPhotoModal();
    initLetter();
    initQuotes();
    initLoveButton();
    initCake();
    initFinalScene();
    initFooterHearts();
    initMusic();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
