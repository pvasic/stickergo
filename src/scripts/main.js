/**
 * main.js — поведение лендинга:
 * мобильное меню, fade-in по скроллу, живые превью персонажей, i18n, параллакс.
 */

/* ---------- Мобильное меню ---------- */
const navToggle = document.getElementById('nav-toggle');
const mobileNav = document.getElementById('mobile-nav');

if (navToggle && mobileNav) {
  navToggle.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  // Закрываем меню после перехода по ссылке
  mobileNav.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    })
  );
}

/* ---------- Fade-in при скролле ---------- */
const fadeEls = document.querySelectorAll('.fade-in, .char-card');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, idx) => {
        if (entry.isIntersecting) {
          // Небольшая каскадная задержка для красивого появления
          setTimeout(() => entry.target.classList.add('visible'), idx * 70);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  fadeEls.forEach((el) => io.observe(el));
} else {
  fadeEls.forEach((el) => el.classList.add('visible'));
}

/* ---------- Параллакс hero-стикера ---------- */
const heroSticker = document.querySelector('.hero-sticker');
if (heroSticker && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  window.addEventListener(
    'mousemove',
    (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 16;
      const y = (e.clientY / window.innerHeight - 0.5) * 16;
      heroSticker.style.translate = `${x}px ${y}px`;
    },
    { passive: true }
  );
}

/* ---------- Живые превью персонажей (2.5D риг, lazy) ---------- */
async function mountCharacterPreviews() {
  const slots = document.querySelectorAll('[data-character]');
  if (!slots.length) return;
  try {
    const { renderPreview } = await import('./builders/characterPreview.js');
    slots.forEach((slot) => {
      renderPreview(slot, slot.dataset.character, { animate: true });
    });
  } catch {
    // Риг ещё не загружен/недоступен — показываем эмодзи-заглушки
    const fallback = { human: '🧑', boy: '🧒', fox: '🦊', cat: '🐱', dog: '🐶', bird: '🐦' };
    slots.forEach((slot) => {
      slot.innerHTML = `<div style="font-size:64px;display:grid;place-items:center;height:100%">${
        fallback[slot.dataset.character] || '✨'
      }</div>`;
    });
  }
}
// Превью грузим лениво — не блокируем LCP
if ('requestIdleCallback' in window) {
  requestIdleCallback(mountCharacterPreviews);
} else {
  setTimeout(mountCharacterPreviews, 300);
}

/* ---------- i18n (lazy, опционально) ---------- */
async function initI18n() {
  try {
    const { i18n } = await import('./i18n/index.js');
    await i18n.init();

    const selector = document.getElementById('language-selector');
    if (selector) {
      selector.value = i18n.currentLocale;
      selector.addEventListener('change', (e) => i18n.setLocale(e.target.value));
    }
  } catch {
    /* i18n отключён — остаётся дефолтный английский текст */
  }
}
initI18n();
