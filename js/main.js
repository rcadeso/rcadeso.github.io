/* ── THEME TOGGLE ──────────────────────────────────────────── */
const html = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const themeIcon = themeToggle.querySelector('.theme-icon');

const savedTheme = localStorage.getItem('theme') ||
  (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
html.setAttribute('data-theme', savedTheme);
themeIcon.textContent = savedTheme === 'dark' ? '☀' : '☾';

themeToggle.addEventListener('click', () => {
  const current = html.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  themeIcon.textContent = next === 'dark' ? '☀' : '☾';
  updateCharts();
});

/* ── MOBILE NAV ─────────────────────────────────────────────── */
const hamburger = document.getElementById('navHamburger');
const mobileNav = document.getElementById('navMobile');
hamburger.addEventListener('click', () => {
  mobileNav.classList.toggle('open');
});
mobileNav.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => mobileNav.classList.remove('open'));
});

/* ── NAV ACTIVE LINK ─────────────────────────────────────────── */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navLinks.forEach(l => l.classList.remove('active'));
      const active = document.querySelector(`.nav-links a[href="#${e.target.id}"]`);
      if (active) active.classList.add('active');
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });
sections.forEach(s => observer.observe(s));

/* ── FOOTER YEAR ─────────────────────────────────────────────── */
document.getElementById('footerYear').textContent = `© ${new Date().getFullYear()}`;

/* ── SCROLL FADE-UP ─────────────────────────────────────────── */
function addFadeUp() {
  const targets = document.querySelectorAll(
    '.project-card, .metric-card, .timeline-content, .contact-card, .about-content, .skill-group'
  );
  targets.forEach(el => el.classList.add('fade-up'));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 60);
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -60px 0px' });
  targets.forEach(el => io.observe(el));
}

/* ── COUNTER ANIMATION ──────────────────────────────────────── */
function animateCounters() {
  const counters = document.querySelectorAll('.metric-num[data-target]');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      const duration = 1200;
      const start = performance.now();
      function step(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target).toLocaleString() + suffix;
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -80px 0px' });
  counters.forEach(c => io.observe(c));
}

/* ── SKILL BAR ANIMATION ─────────────────────────────────────── */
function animateSkillBars() {
  const bars = document.querySelectorAll('.skill-fill[data-width]');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.style.width = entry.target.dataset.width + '%';
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -60px 0px' });
  bars.forEach(b => io.observe(b));
}

/* ── PROJECT FILTER ─────────────────────────────────────────── */
function initFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      cards.forEach(card => {
        const tags = (card.dataset.tags || '').split(' ');
        const match = filter === 'all' || tags.includes(filter);
        card.classList.toggle('hidden', !match);
      });
    });
  });
}

/* ── CHARTS ─────────────────────────────────────────────────── */
let heroChartInstance = null;
let radarChartInstance = null;

function getChartColors() {
  const isDark = html.getAttribute('data-theme') === 'dark';
  return {
    textColor:   isDark ? '#94A3B8' : '#475569',
    gridColor:   isDark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.07)',
    accent:      '#6366F1',
    cyan:        '#06B6D4',
  };
}

function buildHeroChart() {
  const ctx = document.getElementById('heroChart');
  if (!ctx) return;
  const c = getChartColors();
  const labels = Array.from({length: 20}, (_, i) => i + 1);
  const train = labels.map(e => 0.5 + 0.42 * (1 - Math.exp(-e / 5)) + (Math.random() - 0.5) * 0.025);
  const val   = labels.map(e => 0.45 + 0.41 * (1 - Math.exp(-e / 6)) + (Math.random() - 0.5) * 0.03);
  if (heroChartInstance) heroChartInstance.destroy();
  heroChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Train accuracy',
          data: train,
          borderColor: c.accent,
          backgroundColor: 'transparent',
          borderWidth: 2,
          tension: 0.4,
          pointRadius: 0,
        },
        {
          label: 'Val accuracy',
          data: val,
          borderColor: c.cyan,
          backgroundColor: 'transparent',
          borderWidth: 2,
          borderDash: [4, 3],
          tension: 0.4,
          pointRadius: 0,
        }
      ]
    },
    options: {
      responsive: true,
      animation: { duration: 1000, easing: 'easeOutCubic' },
      plugins: {
        legend: {
          labels: { color: c.textColor, font: { size: 11, family: 'DM Mono' }, boxWidth: 14 }
        },
        tooltip: {
          callbacks: {
            label: ctx => `${ctx.dataset.label}: ${ctx.parsed.y.toFixed(3)}`
          }
        }
      },
      scales: {
        x: {
          ticks: { color: c.textColor, font: { size: 10 }, maxTicksLimit: 5 },
          grid:  { color: c.gridColor },
        },
        y: {
          min: 0.4, max: 1.0,
          ticks: { color: c.textColor, font: { size: 10 }, callback: v => v.toFixed(1) },
          grid:  { color: c.gridColor },
        }
      }
    }
  });
}

function buildRadarChart() {
  const ctx = document.getElementById('radarChart');
  if (!ctx) return;
  const c = getChartColors();
  if (radarChartInstance) radarChartInstance.destroy();
  radarChartInstance = new Chart(ctx, {
    type: 'radar',
    data: {
      labels: ['Machine\nLearning', 'Statistics', 'Data Eng.', 'Visualization', 'NLP', 'MLOps'],
      datasets: [{
        label: 'Proficiency',
        data: [90, 85, 80, 88, 78, 72],
        borderColor: c.accent,
        backgroundColor: c.accent + '22',
        borderWidth: 2,
        pointBackgroundColor: c.accent,
        pointRadius: 4,
      }]
    },
    options: {
      responsive: true,
      animation: { duration: 900 },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: { label: ctx => `${ctx.raw}%` }
        }
      },
      scales: {
        r: {
          min: 0, max: 100,
          ticks: {
            stepSize: 25,
            color: c.textColor,
            font: { size: 10 },
            backdropColor: 'transparent',
          },
          grid:        { color: c.gridColor },
          angleLines:  { color: c.gridColor },
          pointLabels: { color: c.textColor, font: { size: 11, family: 'DM Sans' } },
        }
      }
    }
  });
}

function updateCharts() {
  buildHeroChart();
  buildRadarChart();
}

/* ── INIT ───────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  addFadeUp();
  animateCounters();
  animateSkillBars();
  initFilter();
  buildHeroChart();
  buildRadarChart();
});
