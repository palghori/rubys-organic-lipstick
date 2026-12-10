import '@fontsource/bodoni-moda/latin-500.css';
import '@fontsource/bodoni-moda/latin-500-italic.css';
import '@fontsource/bodoni-moda/latin-800.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import './styles/main.css';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { init3DScene } from './three/scene.js';
import { initUI } from './ui/sections.js';
import { startPreloaderCanvas } from './ui/artwork.js';

gsap.registerPlugin(ScrollTrigger);

const $ = (s) => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. Preloader liquid curtain
const preEl = $('#pre');
const stopPreCanvas = startPreloaderCanvas($('#pre-cv'));
const finishPreloader = () => {
  if (!preEl) return;
  preEl.classList.add('done');
  setTimeout(() => {
    stopPreCanvas();
    preEl.remove();
  }, 1100);
};
if (reducedMotion) {
  finishPreloader();
} else {
  setTimeout(finishPreloader, 1500);
}

// 2. Word-rise animations (DOM-safe walker preserving nested <em> tags)
let wordCounter = 0;
const wrapWords = (node) => {
  if (node.nodeType === Node.TEXT_NODE) {
    const parts = node.textContent.split(/(\s+)/);
    const frag = document.createDocumentFragment();
    parts.forEach((tok) => {
      if (!tok) return;
      if (/^\s+$/.test(tok)) {
        frag.appendChild(document.createTextNode(tok));
      } else {
        const span = document.createElement('span');
        span.className = 'w';
        const inner = document.createElement('i');
        inner.style.setProperty('--n', wordCounter++);
        inner.textContent = tok;
        span.appendChild(inner);
        frag.appendChild(span);
      }
    });
    node.replaceWith(frag);
  } else if (node.nodeType === Node.ELEMENT_NODE) {
    [...node.childNodes].forEach(wrapWords);
  }
};

document.querySelectorAll('.rise').forEach((el) => {
  wordCounter = 0;
  [...el.childNodes].forEach(wrapWords);
});

const riseObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('in');
    });
  },
  { threshold: 0.25 }
);
document.querySelectorAll('.rise').forEach((el) => riseObserver.observe(el));
setTimeout(() => $('#top .rise')?.classList.add('in'), reducedMotion ? 100 : 1850);

// 3. Lenis smooth scroll synced with GSAP ScrollTrigger
const lenis = reducedMotion
  ? null
  : new Lenis({
      duration: 1.15,
      smoothWheel: true,
    });

if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);
}

const scrollToTarget = (selectorOrY) => {
  if (lenis) {
    lenis.scrollTo(selectorOrY, { duration: 1.1 });
  } else if (typeof selectorOrY === 'number') {
    window.scrollTo({ top: selectorOrY, behavior: 'smooth' });
  } else {
    document.querySelector(selectorOrY)?.scrollIntoView({ behavior: 'smooth' });
  }
};

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const href = link.getAttribute('href');
    if (href && href.length > 1 && document.querySelector(href)) {
      e.preventDefault();
      scrollToTarget(href);
    }
  });
});

// 4. Shared state + UI + 3D Stage
let selectedShade = 0;

const { updateHotspots, updateInsideChapter } = initUI({
  getSelectedIndex: () => selectedShade,
  setSelectedIndex: (idx) => {
    selectedShade = idx;
  },
  reducedMotion,
  scrollToTop: () => scrollToTarget(0),
});

init3DScene({
  getSelectedIndex: () => selectedShade,
  onHotspotProject: updateHotspots,
});

// 5. Scroll progress, nav highlight & hero fade
const sectionIds = ['top', 'inside', 'muse', 'shop', 'reels', 'finder', 'edit'];
const sections = sectionIds.map((id) => document.getElementById(id));
const navLinks = [...document.querySelectorAll('#nav a')];
const insideEl = $('#inside');
const pctEl = $('#pct');
const heroInfo = $('.hinfo');
const heroHead = $('.hh');
const heroPrev = $('#pv');
const heroNext = $('#nx');
const heroCta = $('.hero-cta-wrap');
const heroKicker = $('.hero-kicker');

const onScroll = () => {
  const doc = document.documentElement;
  const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
  const pct = Math.round((window.scrollY / maxScroll) * 100);
  pctEl.textContent = `${pct}%`;

  let activeIdx = 0;
  sections.forEach((sec, i) => {
    if (sec && sec.getBoundingClientRect().top < window.innerHeight * 0.45) {
      activeIdx = i;
    }
  });
  navLinks.forEach((a, i) => a.classList.toggle('on', i === activeIdx));

  if (insideEl) {
    const st = clamp(
      -insideEl.getBoundingClientRect().top / Math.max(1, insideEl.offsetHeight - window.innerHeight)
    );
    updateInsideChapter(st);
  }

  const heroFade = clamp(1 - (window.scrollY / Math.max(1, window.innerHeight)) * 2.1);
  if (heroInfo) heroInfo.style.opacity = heroFade;
  if (heroHead) heroHead.style.opacity = clamp(1 - (window.scrollY / Math.max(1, window.innerHeight)) * 1.6);
  if (heroPrev) heroPrev.style.opacity = heroFade;
  if (heroNext) heroNext.style.opacity = heroFade;
  if (heroCta) heroCta.style.opacity = heroFade;
  if (heroKicker) heroKicker.style.opacity = heroFade;
};

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
