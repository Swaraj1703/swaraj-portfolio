// Site-wide client behavior:
// - Theme toggle + localStorage persistence (with html.light-mode-preload handoff)
// - Smooth scroll on in-page anchor clicks
// - Reveal-on-scroll IntersectionObserver
// - Active-section IntersectionObserver for both navs
// - Sticky scroll-nav visibility past hero (55% threshold)
// - One-shot hide of the hero scroll hint on first scroll
//
// All animation-driven effects defer to prefers-reduced-motion via CSS (reveal/fade-up
// rules already neutralized in base.css). This script only manages classes; the visual
// behavior is in CSS.

type ThemeMode = 'light' | 'dark';

const THEME_KEY = 'theme';

function applyTheme(mode: ThemeMode) {
  document.documentElement.classList.remove('light-mode-preload');
  document.body.classList.toggle('light', mode === 'light');
}

function bootTheme() {
  let saved: ThemeMode | null = null;
  try {
    const raw = localStorage.getItem(THEME_KEY);
    if (raw === 'light' || raw === 'dark') saved = raw;
  } catch (_) {}
  applyTheme(saved ?? 'dark');

  const btn = document.getElementById('themeBtn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const next: ThemeMode = document.body.classList.contains('light') ? 'dark' : 'light';
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (_) {}
  });
}

function bootSmoothScroll() {
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const id = href.slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY;
      const offset = id === 'hero' ? 0 : -20;
      window.scrollTo({ top: top + offset, behavior: 'smooth' });
    });
  });
}

function bootRevealOnScroll() {
  const els = document.querySelectorAll<HTMLElement>('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-shown'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-shown');
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -10% 0px' },
  );
  els.forEach((el) => io.observe(el));
}

function bootActiveSection() {
  if (!('IntersectionObserver' in window)) return;
  const sectionIds = ['about', 'projects', 'experience', 'contact'];
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter((s): s is HTMLElement => Boolean(s));
  const links = Array.from(document.querySelectorAll<HTMLElement>('[data-nav]'));

  function setActive(id: string) {
    links.forEach((l) => l.classList.toggle('is-active', l.dataset.nav === id));
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) setActive(e.target.id);
      });
    },
    { rootMargin: '-42% 0px -52% 0px', threshold: 0 },
  );
  sections.forEach((s) => io.observe(s));
}

function bootScrollDriven() {
  const scrollNav = document.getElementById('scrollNav');
  const scrollHint = document.getElementById('scrollHint');

  const onScroll = () => {
    const y = window.scrollY;
    const vh = window.innerHeight;
    if (scrollNav) scrollNav.classList.toggle('is-visible', y > vh * 0.55);
    if (scrollHint && y > 40) scrollHint.style.opacity = '0';
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Reveal the scroll hint after intro animations settle (~1.4s).
  if (scrollHint) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(
      () => {
        if (window.scrollY <= 40) scrollHint.style.opacity = '1';
      },
      reduced ? 0 : 1400,
    );
  }
}

function boot() {
  bootTheme();
  bootSmoothScroll();
  bootRevealOnScroll();
  bootActiveSection();
  bootScrollDriven();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
