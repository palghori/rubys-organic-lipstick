import {
  SHADES,
  CHAPTERS,
  HOTSPOTS,
  INGREDIENTS,
  MUSES,
  REELS,
  SKIN_TONES,
  REGULAR_PRICE,
  SALE_RATE,
  fmtINR,
} from '../data/catalog.js';
import { makeMusePortrait, makeMusePortraitSvg, makeReelCover, startFilmCanvas } from './artwork.js';
import { createAmbientPlayer } from '../audio/ambient.js';

const $ = (s) => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC_MAP[c]);

function bindMediaFallback(root, selector) {
  root?.querySelectorAll(selector).forEach((el) => {
    el.addEventListener('error', () => el.remove(), { once: true });
  });
}

const PROP_EMOJI = {
  cherry: '🍒',
  heart: '🤍',
  powder: '🪞',
};

function createCarousel(el, count, speed, paint) {
  let off = 0;
  let vel = 0;
  let hover = false;
  let drag = false;
  let lastX = 0;
  let visible = false;
  let paused = false;
  let goal = null;
  el._moved = false;

  el.addEventListener('pointerenter', () => { hover = true; });
  el.addEventListener('pointerleave', () => { hover = false; drag = false; });
  el.addEventListener('pointerdown', (e) => {
    drag = true;
    lastX = e.clientX;
    vel = 0;
    el._moved = false;
    goal = null;
  });
  window.addEventListener('pointerup', () => { drag = false; });
  el.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    if (Math.abs(dx) > 3) el._moved = true;
    off -= dx / 250;
    vel = -dx / 250;
  });

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  }).observe(el);

  const tick = () => {
    requestAnimationFrame(tick);
    if (!visible) return;
    if (goal !== null) {
      off += (goal - off) * 0.12;
      if (Math.abs(goal - off) < 0.003) {
        off = goal;
        goal = null;
      }
    } else if (!drag) {
      off += vel;
      vel *= 0.94;
      if (!hover && !paused) off += speed;
    }

    for (let i = 0; i < count; i++) {
      let d = (((i - off) % count) + count) % count;
      if (d > count / 2) d -= count;
      paint(i, d);
    }
  };
  requestAnimationFrame(tick);

  return {
    go(delta) { goal = Math.round(off) + delta; },
    toggle() { paused = !paused; return paused; },
  };
}

export function initUI({ getSelectedIndex, setSelectedIndex, reducedMotion, scrollToTop }) {
  const salePrice = REGULAR_PRICE * SALE_RATE;

  // 1. BAG DRAWER (schema-validated storage)
  const BAG_KEY = 'rubys_organic_bag_v1';
  const loadBag = () => {
    const out = {};
    try {
      const raw = JSON.parse(localStorage.getItem(BAG_KEY) || '{}');
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        for (const [k, v] of Object.entries(raw)) {
          const idx = Number(k);
          const qty = Number(v);
          if (Number.isInteger(idx) && idx >= 0 && idx < SHADES.length && Number.isInteger(qty) && qty > 0 && qty <= 99) {
            out[idx] = qty;
          }
        }
      }
    } catch {
      // Ignore tampered or unavailable storage
    }
    return out;
  };
  const saveBag = () => {
    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(bagMap));
    } catch {
      // Ignore storage quota errors
    }
  };
  const bagMap = loadBag();
  const bagDrawer = $('#bd');
  const bagList = $('#bl');
  const bagCount = $('#bc');
  const bagTotal = $('#bt');
  const bagSave = $('#bsave');
  const checkoutBtn = $('#checkout-btn');
  const orderToast = $('#order-toast');

  const renderBag = () => {
    const keys = Object.keys(bagMap);
    const totalQty = keys.reduce((sum, k) => sum + bagMap[k], 0);
    bagCount.textContent = totalQty;

    if (!keys.length) {
      bagList.innerHTML = '<p style="opacity:.7;padding:24px 0">Your bag is empty. Add a shade to preview your Black Friday order.</p>';
      bagTotal.textContent = fmtINR(0);
      bagSave.textContent = '−' + fmtINR(0);
      checkoutBtn.disabled = true;
      saveBag();
      return;
    }

    checkoutBtn.disabled = false;
    bagList.innerHTML = keys
      .map((k) => {
        const s = SHADES[k];
        return `<div class="bi">
          <i style="background:${esc(s.hex)}"></i>
          <div>
            <b>${esc(s.name)}</b>
            <small>${esc(s.finish)} · ${esc(fmtINR(salePrice))}</small>
            <div class="q">
              <button type="button" data-q="-1" data-k="${esc(k)}" aria-label="Decrease ${esc(s.name)}">−</button>
              <span>${bagMap[k]}</span>
              <button type="button" data-q="1" data-k="${esc(k)}" aria-label="Increase ${esc(s.name)}">+</button>
            </div>
          </div>
          <button type="button" class="rm" data-k="${esc(k)}" aria-label="Remove ${esc(s.name)}">✕</button>
        </div>`;
      })
      .join('');

    const sub = totalQty * salePrice;
    const saved = totalQty * (REGULAR_PRICE - salePrice);
    bagTotal.textContent = fmtINR(sub);
    bagSave.textContent = '−' + fmtINR(saved);
    saveBag();
  };

  const addToBag = (idx) => {
    const i = Number(idx ?? getSelectedIndex());
    if (!Number.isInteger(i) || i < 0 || i >= SHADES.length) return;
    bagMap[i] = Math.min(99, (bagMap[i] || 0) + 1);
    orderToast.hidden = true;
    renderBag();
    $('#bag')?.animate([{ transform: 'scale(1.22)' }, { transform: 'none' }], { duration: 220 });
  };

  $('#bag').addEventListener('click', () => {
    const isOpen = bagDrawer.classList.toggle('on');
    bagDrawer.setAttribute('aria-hidden', String(!isOpen));
  });
  $('#bdx').addEventListener('click', () => {
    bagDrawer.classList.remove('on');
    bagDrawer.setAttribute('aria-hidden', 'true');
  });
  bagDrawer.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn || !btn.dataset.k) return;
    const k = btn.dataset.k;
    if (btn.dataset.q) {
      bagMap[k] += Number(btn.dataset.q);
      if (bagMap[k] < 1) delete bagMap[k];
    } else {
      delete bagMap[k];
    }
    renderBag();
  });
  checkoutBtn.addEventListener('click', () => {
    orderToast.hidden = false;
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      bagDrawer.classList.remove('on');
      bagDrawer.setAttribute('aria-hidden', 'true');
    }
  });
  renderBag();

  // 2. HERO SHADE INFO & CONTROLS
  const updateHeroInfo = () => {
    const i = getSelectedIndex();
    const s = SHADES[i];
    $('#hn').textContent = `${String(i + 1).padStart(2, '0')} / ${String(SHADES.length).padStart(2, '0')} · ${s.finish.toUpperCase()}`;
    $('#hs').textContent = s.name;
    $('#ho').textContent = fmtINR(REGULAR_PRICE);
    $('#hp').textContent = fmtINR(salePrice);
  };

  $('#pv').addEventListener('click', () => {
    setSelectedIndex((getSelectedIndex() + SHADES.length - 1) % SHADES.length);
    updateHeroInfo();
  });
  $('#nx').addEventListener('click', () => {
    setSelectedIndex((getSelectedIndex() + 1) % SHADES.length);
    updateHeroInfo();
  });
  window.addEventListener('keydown', (e) => {
    if (window.scrollY < window.innerHeight * 0.5) {
      if (e.key === 'ArrowRight') $('#nx').click();
      if (e.key === 'ArrowLeft') $('#pv').click();
    }
  });

  // Allow horizontal swipe/drag on Hero to slide between 3D shades
  const heroEl = $('#top');
  let heroStartX = 0;
  let heroDragging = false;
  heroEl?.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a')) return;
    heroDragging = true;
    heroStartX = e.clientX;
  });
  heroEl?.addEventListener('pointerup', (e) => {
    if (!heroDragging) return;
    heroDragging = false;
    const dx = e.clientX - heroStartX;
    if (dx < -40) $('#nx').click();
    else if (dx > 40) $('#pv').click();
  });
  updateHeroInfo();

  // 3. INSIDE CHAPTERS, HOTSPOTS & INGREDIENTS
  const chsEl = $('#chs');
  chsEl.innerHTML = CHAPTERS.map(
    (c, i) => `<button type="button" data-idx="${i}" role="tab" aria-label="${c.title}">
      <div class="ring"><span>${c.num}</span></div>
      <div class="ch-meta"><b>${c.num}</b><small>${c.short}</small></div>
    </button>`
  ).join('');

  const insideEl = $('#inside');
  chsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const i = Number(btn.dataset.idx);
    const targetY = insideEl.offsetTop + ((i + 0.5) / 4) * (insideEl.offsetHeight - window.innerHeight);
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  });

  const hotspotsEl = $('#hotspots');
  hotspotsEl.innerHTML = HOTSPOTS.map(
    (h) => `<div class="hs-item" data-anchor="${h.anchor}">
      <div class="hs-pill"><b>${h.label}</b><small>${h.sub}</small></div>
      <div class="hs-line"></div>
    </div>`
  ).join('');
  const hotspotNodes = [...hotspotsEl.children];

  const ingredientsEl = $('#ingredients');
  ingredientsEl.innerHTML = INGREDIENTS.map(
    (ing) => `<div class="ing-item" style="transform:translate(calc(-50% + ${ing.x}), calc(-50% + ${ing.y}))">
      <div class="ing-pill"><b>${ing.label}</b><small>${ing.sub}</small></div>
      <div class="ing-orb" style="background:radial-gradient(circle at 30% 30%, #fff6, ${ing.color})"></div>
    </div>`
  ).join('');

  const updateHotspots = (visible, coords) => {
    hotspotsEl.style.opacity = visible ? '1' : '0';
    if (!visible || !coords) return;
    hotspotNodes.forEach((node) => {
      const pt = coords[node.dataset.anchor];
      if (!pt) return;
      node.style.left = `${pt.x}px`;
      node.style.top = `${pt.y}px`;
    });
  };

  const updateInsideChapter = (st) => {
    const k = Math.min(3, Math.floor(st * 4));
    const ch = CHAPTERS[k];
    $('#ch-cur').textContent = ch.num;
    $('#ch-fill').style.width = `${clamp((k + 1) * 25, 25, 100)}%`;
    $('#ck').textContent = ch.kicker;
    $('#ct').textContent = ch.title;
    $('#cp').textContent = ch.body;

    [...chsEl.children].forEach((btn, i) => {
      btn.classList.toggle('active', i === k);
      const p = i < k ? 100 : i === k ? clamp(st * 4 - k) * 100 : 0;
      btn.style.setProperty('--p', p);
    });

    // Show formula ingredients in Chapter 03 (st between 0.48 and 0.78)
    const showIng = st > 0.46 && st < 0.78;
    ingredientsEl.style.opacity = showIng ? '1' : '0';
  };

  // 4. MUSE ARC
  const arcEl = $('#arc');
  const musePortraits = MUSES.map((m, i) => {
    const s = SHADES[m.shade];
    return makeMusePortrait(i, s.hex, s.finish);
  });
  arcEl.innerHTML = MUSES.map((m, i) => {
    const s = SHADES[m.shade];
    const num = String(i + 1).padStart(2, '0');
    const svg = makeMusePortraitSvg(i, s.hex, s.finish);
    return `<div class="m">
      ${svg}
      <img class="m-img" src="/muses/muse-${num}.jpg" alt="${esc(m.title)} wearing ${esc(s.name)}" loading="lazy">
      <div class="m-scrim" aria-hidden="true"></div>
      <span class="no">${num}</span>
      <b>${esc(m.title)}</b>
      <small>${esc(m.blurb)}</small>
      <div class="m-foot">
        <small class="m-shade"><i class="m-swatch" style="background:${esc(s.hex)}"></i>${esc(s.name)} · ${esc(fmtINR(salePrice))}</small>
        <button type="button" data-add="${m.shade}">ADD +</button>
      </div>
    </div>`;
  }).join('');
  bindMediaFallback(arcEl, '.m-img');

  const museCards = [...arcEl.children];
  createCarousel(arcEl, MUSES.length, reducedMotion ? 0 : 0.0035, (i, d) => {
    const a = d * 0.36;
    const el = museCards[i];
    const op = clamp(1.6 - Math.abs(a) * 1.25);
    el.style.transform = `translate(-50%,-50%) translate3d(${820 * Math.sin(a)}px, 0, ${820 * (1 - Math.cos(a))}px) rotateY(${-a}rad)`;
    el.style.opacity = op;
    el.style.zIndex = 50 - Math.round(Math.abs(d) * 4);
    el.style.pointerEvents = op < 0.15 ? 'none' : 'auto';
  });
  arcEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-add]');
    if (btn && !arcEl._moved) addToBag(Number(btn.dataset.add));
  });

  const mqText = '<b>Kiss often.</b> <em>Stay bold.</em> <b>One swipe.</b> <em>All eyes.</em> <b>Ruby’s Organic</b> <em>ruby, wine &amp; rose gold ·</em> ';
  $('#mq').innerHTML = `<div>${mqText.repeat(6)}</div>`;

  // 5. MUSE FILM
  for (const [sel, offset] of [['.cols.l', 0], ['.cols.r', 3]]) {
    const col = $(sel);
    if (!col) continue;
    col.innerHTML =
      '<div>' +
      [0, 1]
        .map(() =>
          SHADES.map((s, i) => {
            const idx = (i + offset) % MUSES.length;
            const num = String(idx + 1).padStart(2, '0');
            const fallback = musePortraits[idx];
            return `<span style="background-image:url('/muses/muse-${num}.jpg'), url('${fallback}'); background-color:${s.hex}"></span>`;
          }).join('')
        )
        .join('') +
      '</div>';
  }
  startFilmCanvas($('#film-cv'));

  // Soothing ambient instrumental sound toggle for Muse Film & Reel Viewer
  const ambient = createAmbientPlayer();
  const sndBtn = $('#snd');
  const rsndBtn = $('#rsnd');
  const syncSoundUI = (on) => {
    if (sndBtn) sndBtn.textContent = on ? 'Sound on' : 'Sound off';
    if (rsndBtn) rsndBtn.textContent = on ? '🔊' : '🔇';
  };
  sndBtn?.addEventListener('click', () => {
    syncSoundUI(ambient.toggle());
  });
  rsndBtn?.addEventListener('click', () => {
    syncSoundUI(ambient.toggle());
  });

  // Gently fade out ambient music when scrolling away from Film (unless Reel Viewer is open)
  const filmEl = $('#film');
  if (filmEl) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && !$('#rv')?.classList.contains('on') && ambient.isPlaying()) {
        ambient.stop();
        syncSoundUI(false);
      }
    }, { threshold: 0.05 }).observe(filmEl);
  }

  // 6. SWATCH BAR
  const cardsEl = $('#cards');
  cardsEl.innerHTML = SHADES.map((s, i) => {
    const prop = PROP_EMOJI[s.prop] || '🍒';
    return `<article class="card" style="background:linear-gradient(160deg, ${s.hex}, #1c0510)">
      <div class="card-top">
        <span>${String(i + 1).padStart(2, '0')} / ${String(SHADES.length).padStart(2, '0')}</span>
        <span>${s.finish}</span>
      </div>
      <h3>${s.name}</h3>
      <div class="card-prop" aria-hidden="true">${prop}</div>
      <div class="lc" style="--c:${s.hex}"></div>
      <div class="card-notes">${s.notes}</div>
      <div class="bars">
        <label>Hydration<span style="--v:${s.stats.hydration}%"></span></label>
        <label>Pigment<span style="--v:${s.stats.pigment}%"></span></label>
        <label>Shine<span style="--v:${s.stats.shine}%"></span></label>
        <label>Wear<span style="--v:${s.stats.wear}%"></span></label>
      </div>
      <div class="card-foot">
        <b>${fmtINR(salePrice)}</b>
        <button type="button" class="add" data-i="${i}" aria-label="Add ${s.name} to bag">+</button>
      </div>
    </article>`;
  }).join('');

  cardsEl.addEventListener('click', (e) => {
    if (e.target.classList.contains('add')) addToBag(Number(e.target.dataset.i));
  });
  cardsEl.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * 100;
      const py = ((e.clientY - r.top) / r.height) * 100;
      card.style.setProperty('--mx', `${px}%`);
      card.style.setProperty('--my', `${py}%`);
      card.style.transform = `perspective(700px) rotateY(${((px / 100) - 0.5) * 14}deg) rotateX(${-((py / 100) - 0.5) * 10}deg)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });

  // 7. LIP REELS + STORY VIEWER
  const reelCovers = REELS.map((r, i) => makeReelCover(i, SHADES[r.shade].hex));
  const reelNum = (idx) => String(idx + 1).padStart(2, '0');
  const stripEl = $('#strip');
  stripEl.innerHTML = REELS.map((r, i) => {
    const s = SHADES[r.shade];
    const num = reelNum(i);
    return `<div class="rl" data-i="${i}" style="background:url('${reelCovers[i]}') center/cover">
      <video class="rl-vid" src="/reels/reel-${num}.mp4" poster="${reelCovers[i]}" muted loop playsinline preload="metadata"></video>
      <div class="rl-scrim" aria-hidden="true"></div>
      <small>REEL ${num} · ${esc(r.duration)}</small>
      <div class="pl" aria-hidden="true">▶</div>
      <div>
        <small>${esc(s.name)}</small>
        <div><b>${esc(r.title)}</b></div>
        <div class="pb"></div>
      </div>
    </div>`;
  }).join('');
  bindMediaFallback(stripEl, '.rl-vid');

  // Auto-play strip videos only while #reels is in viewport
  new IntersectionObserver(
    ([entry]) => {
      stripEl.querySelectorAll('video').forEach((v) => {
        if (entry.isIntersecting) v.play().catch(() => {});
        else v.pause();
      });
    },
    { threshold: 0.1 }
  ).observe(stripEl);

  const reelCards = [...stripEl.children];
  const rcar = createCarousel(stripEl, REELS.length, reducedMotion ? 0 : 0.0032, (i, d) => {
    const el = reelCards[i];
    const a = Math.abs(d);
    el.style.transform = `translate(-50%,-50%) translateX(${d * 195}px) translateZ(${-a * 80}px) rotateY(${-d * 25}deg)`;
    el.style.opacity = clamp(1.5 - a * 0.3);
    el.style.zIndex = 20 - Math.round(a * 2);
    el.style.pointerEvents = a > 3.3 ? 'none' : 'auto';
  });
  $('#rprev').addEventListener('click', () => rcar.go(-1));
  $('#rnext').addEventListener('click', () => rcar.go(1));
  $('#rpause').addEventListener('click', (e) => {
    e.target.textContent = rcar.toggle() ? '▶ Play' : '❚❚ Pause';
  });

  // Story-style Reel Viewer
  const rv = $('#rv');
  const rM = $('#rm');
  let ri = 0;
  let rp = 0;
  let hold = false;
  let ro = false;
  let holdTimer = 0;
  let px = 0;
  let py = 0;
  let lastT = performance.now();

  const reelBg = (idx) =>
    `linear-gradient(180deg, rgba(18,3,10,0.05) 45%, rgba(18,3,10,0.92) 100%), url('${reelCovers[idx]}') center/cover`;

  const renderReelViewer = () => {
    const r = REELS[ri];
    const s = SHADES[r.shade];
    const num = reelNum(ri);
    rM.style.background = reelBg(ri);
    rM.innerHTML = `<video class="rc-vid" src="/reels/reel-${num}.mp4" poster="${reelCovers[ri]}" muted loop playsinline autoplay></video>
      <div class="rc-scrim" aria-hidden="true"></div>
      <small>REEL ${num} · ${esc(r.duration)}</small>
      <small>${esc(s.name)} · ${esc(s.finish)}</small>
      <h3>${esc(r.title)}</h3>
      <p>One swipe, all-day colour.</p>
      <b>${esc(fmtINR(salePrice))}</b>
      <div style="margin-top:8px;display:flex;gap:12px;align-items:center">
        <button type="button" class="btn" id="radd">Add to bag</button>
        <a href="#shop" id="rall" style="color:#fff;font-size:13px">All shades</a>
      </div>`;
    $('#rbk').style.background = s.hex;

    [
      ['rl', (ri + REELS.length - 1) % REELS.length, -1],
      ['rr', (ri + 1) % REELS.length, 1],
    ].forEach(([id, k, dir]) => {
      const el = $('#' + id);
      el.style.background = reelBg(k);
      el.innerHTML = `<video class="rc-vid" src="/reels/reel-${reelNum(k)}.mp4" poster="${reelCovers[k]}" muted loop playsinline preload="metadata"></video>`;
      el.style.setProperty('--x', `${dir * Math.min(345, window.innerWidth * 0.78) * 0.85}px`);
    });
    bindMediaFallback(rv, '.rc-vid');

    $('#rbar').innerHTML = REELS.map(() => '<i><b></b></i>').join('');
  };

  const openReel = (idx) => {
    ri = idx;
    rp = 0;
    ro = true;
    rv.classList.add('on');
    document.body.style.overflow = 'hidden';
    renderReelViewer();
  };

  const closeReel = () => {
    ro = false;
    rv.querySelectorAll('video').forEach((v) => v.pause());
    rv.classList.remove('on');
    document.body.style.overflow = '';
  };

  const stepReel = (delta) => {
    ri = (ri + delta + REELS.length) % REELS.length;
    rp = 0;
    renderReelViewer();
  };

  stripEl.addEventListener('click', (e) => {
    const card = e.target.closest('.rl');
    if (card && !stripEl._moved) openReel(Number(card.dataset.i));
  });
  $('#rx').addEventListener('click', closeReel);
  rv.addEventListener('click', (e) => {
    if (e.target.id === 'radd') addToBag(REELS[ri].shade);
    if (e.target.id === 'rall') closeReel();
  });
  window.addEventListener('keydown', (e) => {
    if (!ro) return;
    if (e.key === 'Escape') closeReel();
    if (e.key === 'ArrowRight') stepReel(1);
    if (e.key === 'ArrowLeft') stepReel(-1);
  });
  $('#rstg').addEventListener('pointerdown', (e) => {
    px = e.clientX;
    py = e.clientY;
    holdTimer = setTimeout(() => {
      hold = true;
      rM.querySelector('video')?.pause();
    }, 200);
  });
  $('#rstg').addEventListener('pointerup', (e) => {
    clearTimeout(holdTimer);
    const wasHold = hold;
    hold = false;
    rM.querySelector('video')?.play().catch(() => {});
    const dx = e.clientX - px;
    const dy = e.clientY - py;
    if (dy > 90) return closeReel();
    if (wasHold || e.target.closest('button,a')) return;
    if (Math.abs(dx) < 16 && Math.abs(dy) < 16) {
      if (e.clientX < window.innerWidth * 0.4) stepReel(-1);
      else if (e.clientX > window.innerWidth * 0.6) stepReel(1);
    }
  });

  const reelLoop = (t) => {
    requestAnimationFrame(reelLoop);
    const dt = t - lastT;
    lastT = t;
    if (!ro) return;
    if (!hold) {
      rp += dt / 6000;
      if (rp >= 1) stepReel(1);
    }
    const bars = $('#rbar').children;
    for (let i = 0; i < bars.length; i++) {
      bars[i].firstChild.style.width = `${i < ri ? 100 : i === ri ? rp * 100 : 0}%`;
    }
  };
  requestAnimationFrame(reelLoop);

  // 8. SHADE FINDER
  let skinIdx = 1;
  let shadeIdx = 0;
  const renderFinder = () => {
    const s = SHADES[shadeIdx];
    document.querySelectorAll('.lp').forEach((p) => { p.style.fill = s.hex; });
    $('#s1').setAttribute('stop-color', SKIN_TONES[skinIdx]);
    $('#s2').setAttribute('stop-color', SKIN_TONES[Math.min(SKIN_TONES.length - 1, skinIdx + 1)]);
    $('#fn').textContent = s.name;
    $('#fi').textContent = `${s.finish} finish · ${s.notes} · ${fmtINR(salePrice)}`;
    $('#dots').innerHTML = SKIN_TONES.map(
      (c, i) => `<button type="button" style="background:${c}" aria-pressed="${i === skinIdx}" data-k="${i}" aria-label="Skin tone ${i + 1}"></button>`
    ).join('');
    $('#pills').innerHTML = SHADES.map(
      (x, i) => `<button type="button" aria-pressed="${i === shadeIdx}" data-f="${i}">${x.name}</button>`
    ).join('');
  };
  $('#finder').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.k !== undefined) skinIdx = Number(btn.dataset.k);
    if (btn.dataset.f !== undefined) shadeIdx = Number(btn.dataset.f);
    renderFinder();
  });
  $('#see3d').addEventListener('click', (e) => {
    e.preventDefault();
    setSelectedIndex(shadeIdx);
    updateHeroInfo();
    scrollToTop();
  });
  renderFinder();

  // 9. THE EDIT
  const pedestalHeights = [18, 26, 14, 30, 22, 16, 28];
  const editEl = $('#ed');
  editEl.innerHTML =
    `<svg viewBox="0 0 100 50" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">
      <g stroke="#7a5745" stroke-width=".32" fill="none" stroke-linecap="round">
        <path d="M93 50C91 36 95 26 89 12M91 32l7-6M92 24l-7-5M90 17l6-7"/>
        <path d="M7 50C9 38 5 28 11 16M9 34l-7-6M8 27l7-5M10 21l-5-7"/>
      </g>
    </svg>` +
    SHADES.slice(0, 7)
      .map(
        (s, i) => `<div class="slot" style="left:${3 + i * 13.6}cqw">
          <div class="tip">
            <small>No. 0${i + 1} · ${s.finish}</small>
            <b>${s.name}</b>
            <small>${s.notes}</small>
            <span>${fmtINR(salePrice)}</span>
            <button type="button" class="add2" data-i="${i}" aria-label="Add ${s.name}">+</button>
          </div>
          <button type="button" class="pk" aria-label="${s.name}">
            <div class="lc" style="--c:${s.hex}"></div>
          </button>
          <div class="pd" style="height:${pedestalHeights[i]}cqw"></div>
        </div>`
      )
      .join('');

  editEl.addEventListener('click', (e) => {
    if (e.target.classList.contains('add2')) addToBag(Number(e.target.dataset.i));
  });

  return { updateHotspots, updateInsideChapter };
}
