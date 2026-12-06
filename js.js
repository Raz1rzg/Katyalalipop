(function () {
  "use strict";

  /* ============================================================
     НАСТРОЙКИ
     ============================================================ */

  // 🎯 ВАША ДАТА РОЖДЕНИЯ (по МСК).
  // Скрипт сам прибавит 16 лет и будет считать время с 16-летия!
  const BIRTH_DATE = new Date('2010-12-06T00:00:00+03:00');

  // Автоматически вычисляем дату 16-летия
  const BIRTHDAY_16 = new Date(BIRTH_DATE);
  BIRTHDAY_16.setFullYear(BIRTH_DATE.getFullYear() + 16);

  // Пожелания — можно дополнять
  const WISHES = [
    'Пусть каждый день приносит радость и улыбки! 😊',
    'Пусть мечты сбываются, а цели достигаются легко! ✨',
    'Пусть рядом всегда будут верные друзья и близкие! ❤',
    'Пусть удача сопутствует во всех начинаниях! 🍀',
    'Пусть жизнь будет яркой, как этот праздник! 🎉',
    'Пусть каждый новый день будет лучше предыдущего! 🌟',
    'Пусть здоровье будет крепким, а настроение — отличным! 💪',
    'Пусть в жизни будет больше путешествий и открытий! 🌍'
  ];

  const pad = (n) => String(n).padStart(2, '0');

  /* ============================================================
     1. СЧЁТЧИК ВРЕМЕНИ
     ============================================================ */
  function initCounter() {
    const el = document.getElementById('ageDigits');
    if (!el) return;

    const startMs = BIRTHDAY_16.getTime();
    if (isNaN(startMs)) {
      el.textContent = '??:??:??';
      return;
    }

    function update() {
      const totalSec = Math.floor(Math.max(0, Date.now() - startMs) / 1000);
      const h = Math.floor(totalSec / 3600);
      const m = Math.floor((totalSec % 3600) / 60);
      const s = totalSec % 60;
      el.textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
    }

    update();
    setInterval(update, 1000);
  }

  /* ============================================================
     2. КОНФЕТТИ
     ============================================================ */
  function initConfetti() {
    const canvas = document.getElementById('confetti');
    if (!canvas) return function () {};

    const ctx = canvas.getContext('2d');
    const COLORS = ['#ff5e8a', '#ffd166', '#8b5cf6', '#4cc9f0', '#f72585', '#ffffff', '#43e97b'];

    let W = 0, H = 0, dpr = 1;
    let particles = [];
    let rafId = null;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawn(count, ox, oy) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3.5 + Math.random() * 9;
        particles.push({
          x: ox, y: oy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 4.5,
          gravity: 0.16 + Math.random() * 0.12,
          w: 5 + Math.random() * 7,
          h: 8 + Math.random() * 10,
          color: COLORS[(Math.random() * COLORS.length) | 0],
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.32,
          shape: Math.random() < 0.25 ? 'circle' : 'rect'
        });
      }
    }

    function tick() {
      ctx.clearRect(0, 0, W, H);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vy += p.gravity;
        p.vx *= 0.994;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;

        if (p.y > H + 80 || p.x < -100 || p.x > W + 100) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.92;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }
      if (particles.length) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
        ctx.clearRect(0, 0, W, H);
      }
    }

    function fire(total) {
      const n = total || 140;
      spawn(n, W / 2, H * 0.42);
      spawn(Math.round(n * 0.3), W * 0.15, H * 0.22);
      spawn(Math.round(n * 0.3), W * 0.85, H * 0.22);
      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', () => setTimeout(resize, 150));

    return fire;
  }

  /* ============================================================
     3. ОТКРЫТКА (конверт)
     ============================================================ */
  function initCard(fireConfetti) {
    const envelope = document.getElementById('envelope');
    const card = document.getElementById('card');
    const hint = document.getElementById('hint');
    if (!envelope || !card) return;

    let opened = false;

    function open() {
      if (opened) return;
      opened = true;
      envelope.classList.add('open');
      if (hint) hint.classList.add('hide');
      setTimeout(() => {
        card.classList.add('show');
        fireConfetti(170);
      }, 520);
    }

    function close() {
      if (!opened) return;
      card.classList.remove('show');
      setTimeout(() => {
        envelope.classList.remove('open');
        if (hint) hint.classList.remove('hide');
        opened = false;
      }, 480);
    }

    envelope.addEventListener('click', open);
    envelope.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });

    const closeBtn = document.getElementById('closeBtn');
    if (closeBtn) closeBtn.addEventListener('click', close);

    card.addEventListener('click', (e) => {
      if (e.target === card) close();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });
  }

  /* ============================================================
     4. МОДАЛЬНОЕ ОКНО
     ============================================================ */
  function initModal() {
    const modal = document.getElementById('modal');
    const modalGift = document.getElementById('modalGift');
    const modalWishes = document.getElementById('modalWishes');
    const modalClose = document.getElementById('modalClose');
    if (!modal) return { open: () => {}, close: () => {} };

    function open(section) {
      if (modalGift) modalGift.style.display = section === 'gift' ? 'block' : 'none';
      if (modalWishes) modalWishes.style.display = section === 'wishes' ? 'block' : 'none';
      modal.classList.add('show');
      modal.setAttribute('aria-hidden', 'false');
    }

    function close() {
      modal.classList.remove('show');
      modal.setAttribute('aria-hidden', 'true');
    }

    if (modalClose) modalClose.addEventListener('click', close);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('show')) close();
    });

    return { open, close };
  }

  /* ============================================================
     5. КНОПКИ
     ============================================================ */
  function initButtons(fireConfetti, modal) {
    const moreBtn = document.getElementById('moreBtn');
    if (moreBtn) moreBtn.addEventListener('click', () => fireConfetti(130));

    const giftBtn = document.getElementById('giftBtn');
    if (giftBtn) giftBtn.addEventListener('click', () => modal.open('gift'));

    let wishIndex = Math.floor(Math.random() * WISHES.length);
    const wishText = document.getElementById('wishText');

    function showNextWish() {
      if (!wishText) return;
      wishText.textContent = WISHES[wishIndex % WISHES.length];
      wishIndex++;
    }

    const wishesBtn = document.getElementById('wishesBtn');
    if (wishesBtn) {
      wishesBtn.addEventListener('click', () => {
        showNextWish();
        modal.open('wishes');
      });
    }

    const newWishBtn = document.getElementById('newWishBtn');
    if (newWishBtn) newWishBtn.addEventListener('click', showNextWish);
  }

  /* ============================================================
     6. ЗАГЛУШКА ДЛЯ ВИДЕО
     ============================================================ */
  function initVideoFallback() {
    document.querySelectorAll('.media video').forEach((v) => {
      const hasSrc = v.getAttribute('src') || v.querySelector('source');
      if (!hasSrc) v.style.display = 'none';
    });
  }

  /* ============================================================
     ЗАПУСК
     ============================================================ */
  function start() {
    initCounter();
    const fireConfetti = initConfetti();
    initCard(fireConfetti);
    const modal = initModal();
    initButtons(fireConfetti, modal);
    initVideoFallback();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();