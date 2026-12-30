/* ==========================================================================
   CHESKA CONEJERO (@dig1.chsk) — Interactive Portfolio Engine
   ========================================================================== */

(() => {
  const WORKS = window.PORTFOLIO_WORKS || [];

  // -------------------- STATE --------------------
  let currentFilter = 'all';
  let currentSearch = '';
  let currentLayout = 'grid';
  let filteredWorks = [...WORKS];
  let lightboxIndex = 0;
  let selectedTopic = 'Brand Identity';

  // -------------------- ELEMENTS --------------------
  const preloader = document.getElementById('preloader');
  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.getElementById('siteHeader');
  const manilaClock = document.getElementById('manilaClock');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const worksGrid = document.getElementById('worksGrid');
  const galleryStatus = document.getElementById('galleryStatus');
  const worksSearch = document.getElementById('worksSearch');

  const lightbox = document.getElementById('lightbox');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lbImage = document.getElementById('lbImage');
  const lbTitle = document.getElementById('lbTitle');
  const lbSeries = document.getElementById('lbSeries');
  const lbCategory = document.getElementById('lbCategory');
  const lbDesc = document.getElementById('lbDesc');
  const lbPalette = document.getElementById('lbPalette');
  const lbTags = document.getElementById('lbTags');
  const lbCounter = document.getElementById('lbCounter');
  const lbArtworkFrame = document.getElementById('lbArtworkFrame');
  const lbGridToggle = document.getElementById('lbGridToggle');
  const lbZoomToggle = document.getElementById('lbZoomToggle');

  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  // -------------------- TOAST --------------------
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  // -------------------- PRELOADER --------------------
  window.addEventListener('load', () => {
    setTimeout(() => {
      preloader.classList.add('done');
    }, 520);
  });

  // Fallback in case load already fired
  setTimeout(() => preloader.classList.add('done'), 1400);

  // -------------------- MANILA LIVE CLOCK --------------------
  function updateManilaClock() {
    if (!manilaClock) return;
    try {
      const now = new Date();
      const fmt = new Intl.DateTimeFormat('en-PH', {
        timeZone: 'Asia/Manila',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }).format(now);
      manilaClock.textContent = `MNL ${fmt.toUpperCase()}`;
    } catch {
      manilaClock.textContent = 'MNL PHT';
    }
  }
  updateManilaClock();
  setInterval(updateManilaClock, 15000);

  // -------------------- SCROLL PROGRESS & HEADER --------------------
  function onScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    siteHeader.classList.toggle('scrolled', scrollTop > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // -------------------- MOBILE MENU --------------------
  function toggleMobileMenu(force) {
    const isOpen = typeof force === 'boolean' ? force : !mobileDrawer.classList.contains('open');
    mobileDrawer.classList.toggle('open', isOpen);
    mobileMenuBtn.classList.toggle('open', isOpen);
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  mobileMenuBtn?.addEventListener('click', () => toggleMobileMenu());
  document.querySelectorAll('.drawer-link').forEach((link) => {
    link.addEventListener('click', () => toggleMobileMenu(false));
  });

  // -------------------- CUSTOM CURSOR + COORD HUD + MAGNETIC --------------------
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const cursorEl = document.getElementById('customCursor');
  const cursorLabel = document.getElementById('cursorLabel');
  const coordText = document.getElementById('coordText');

  if (isFinePointer && cursorEl) {
    document.body.classList.add('custom-cursor-ready');
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let cx = mx;
    let cy = my;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (coordText) {
        coordText.textContent = `X:${String(Math.round(mx)).padStart(4, '0')} Y:${String(Math.round(my)).padStart(4, '0')}`;
      }

      // Subtle parallax on hero stars
      document.querySelectorAll('[data-parallax]').forEach((el) => {
        const factor = parseFloat(el.dataset.parallax || '0.03');
        const dx = (mx - window.innerWidth / 2) * factor;
        const dy = (my - window.innerHeight / 2) * factor;
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      });
    }, { passive: true });

    function animateCursor() {
      cx += (mx - cx) * 0.22;
      cy += (my - cy) * 0.22;
      cursorEl.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Cursor label delegation
    document.addEventListener('mouseover', (e) => {
      const target = e.target.closest('[data-cursor], .work-card, .sticker');
      if (target) {
        const label = target.dataset.cursor || (target.classList.contains('work-card') ? 'INSPECT' : 'DRAG');
        cursorLabel.textContent = label;
        cursorEl.classList.add('is-active');
      }
    });

    document.addEventListener('mouseout', (e) => {
      const target = e.target.closest('[data-cursor], .work-card, .sticker');
      if (target && !target.contains(e.relatedTarget)) {
        cursorEl.classList.remove('is-active');
      }
    });

    // Magnetic buttons
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.18;
        btn.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // -------------------- HERO INTERACTIVE BOUNDING LENSES --------------------
  const blendModes = ['MULTIPLY', 'EXCLUSION', 'DIFFERENCE', 'SCREEN'];
  let blendIdx = 0;
  const heroBlendBadge = document.getElementById('heroBlendBadge');
  document.querySelectorAll('.hero-lens').forEach((lens) => {
    lens.addEventListener('click', () => {
      lens.classList.toggle('active-alt');
      blendIdx = (blendIdx + 1) % blendModes.length;
      if (heroBlendBadge) heroBlendBadge.textContent = `BLEND: ${blendModes[blendIdx]}`;
      showToast(`✦ Switched layer blend to ${blendModes[blendIdx]}`);
    });
  });

  // -------------------- SCROLL REVEAL --------------------
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  // -------------------- 3D TILT CARDS --------------------
  function bindTilt(el, maxTilt = 7) {
    if (!isFinePointer) return;
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * maxTilt * 2;
      const ry = (px - 0.5) * maxTilt * 2;
      el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  }

  document.querySelectorAll('.tilt-card').forEach((card) => {
    bindTilt(card, parseFloat(card.dataset.tiltMax || '6'));
  });

  // -------------------- WORKS GALLERY RENDERING --------------------
  function updateCounts() {
    const counts = {
      all: WORKS.length,
      f1: WORKS.filter((w) => w.category === 'f1').length,
      brand: WORKS.filter((w) => w.category === 'brand').length,
      volleyball: WORKS.filter((w) => w.category === 'volleyball').length,
      events: WORKS.filter((w) => w.category === 'events').length
    };
    Object.entries(counts).forEach(([k, v]) => {
      const badge = document.querySelector(`[data-count-for="${k}"]`);
      if (badge) badge.textContent = v;
    });
  }
  updateCounts();

  function renderWorks() {
    const q = currentSearch.trim().toLowerCase();
    filteredWorks = WORKS.filter((item) => {
      const matchesCat = currentFilter === 'all' || item.category === currentFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      const haystack = `${item.title} ${item.series} ${item.categoryLabel} ${item.tags.join(' ')} ${item.description}`.toLowerCase();
      return haystack.includes(q);
    });

    galleryStatus.textContent = `SHOWING ${String(filteredWorks.length).padStart(2, '0')} OF ${WORKS.length} PIECES${q ? ` · MATCHING "${currentSearch.toUpperCase()}"` : ''}`;

    worksGrid.innerHTML = '';

    if (filteredWorks.length === 0) {
      worksGrid.innerHTML = `
        <div class="empty-state">
          <p>No pieces matched "<strong>${escapeHtml(currentSearch)}</strong>". Try searching for <em>Ferrari</em>, <em>Matcha</em>, <em>UAAP</em>, or <em>Kultura</em>.</p>
        </div>
      `;
      return;
    }

    const frag = document.createDocumentFragment();
    filteredWorks.forEach((work, idx) => {
      const card = document.createElement('article');
      card.className = 'work-card';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `Inspect ${work.title}`);
      card.style.animationDelay = `${Math.min(idx * 24, 360)}ms`;

      const swatches = work.palette
        .slice(0, 4)
        .map((hex) => `<span style="background:${hex}" title="${hex}"></span>`)
        .join('');

      card.innerHTML = `
        <div class="work-media">
          <img src="${work.image}" alt="${escapeHtml(work.title)} — ${escapeHtml(work.series)}" loading="lazy" />
          <div class="card-select-frame" aria-hidden="true">
            <span class="handle tl"></span>
            <span class="handle tr"></span>
            <span class="handle bl"></span>
            <span class="handle br"></span>
          </div>
          <div class="card-glare" aria-hidden="true"></div>
        </div>
        <div class="work-meta">
          <div class="work-meta-top">
            <span class="work-cat">${escapeHtml(work.categoryLabel)}</span>
            <div class="work-swatches">${swatches}</div>
          </div>
          <h3 class="work-title">${escapeHtml(work.title)}</h3>
          <p class="work-series">${escapeHtml(work.series)}</p>
        </div>
      `;

      bindTilt(card, 5.5);

      const open = () => openLightbox(idx);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });

      frag.appendChild(card);
    });

    worksGrid.appendChild(frag);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Filter Pills
  document.querySelectorAll('.filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.filter-pill').forEach((p) => {
        p.classList.remove('active');
        p.setAttribute('aria-selected', 'false');
      });
      pill.classList.add('active');
      pill.setAttribute('aria-selected', 'true');
      currentFilter = pill.dataset.filter;
      renderWorks();
    });
  });

  // Search Input
  worksSearch?.addEventListener('input', (e) => {
    currentSearch = e.target.value;
    renderWorks();
  });

  // Layout Switcher
  document.querySelectorAll('.layout-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.layout-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentLayout = btn.dataset.layout;
      worksGrid.className = `works-grid layout-${currentLayout}`;
    });
  });

  renderWorks();

  // -------------------- LIGHTBOX INSPECTOR --------------------
  function updateLightboxView() {
    const work = filteredWorks[lightboxIndex];
    if (!work) return;

    lbImage.src = work.image;
    lbImage.alt = `${work.title} — ${work.series}`;
    lbTitle.textContent = work.title;
    lbSeries.textContent = `${work.series} · ${work.year}`;
    lbCategory.textContent = work.categoryLabel;
    lbDesc.textContent = work.description;
    lbCounter.textContent = `${String(lightboxIndex + 1).padStart(2, '0')} / ${String(filteredWorks.length).padStart(2, '0')}`;

    lbPalette.innerHTML = work.palette
      .map(
        (hex) => `
          <button type="button" class="palette-chip" data-hex="${hex}" title="Copy ${hex}">
            <i style="background:${hex}"></i>
            <span>${hex}</span>
          </button>
        `
      )
      .join('');

    lbPalette.querySelectorAll('.palette-chip').forEach((chip) => {
      chip.addEventListener('click', () => copyText(chip.dataset.hex, `Copied swatch ${chip.dataset.hex}`));
    });

    lbTags.innerHTML = work.tags.map((t) => `<span>${escapeHtml(t)}</span>`).join('');
    lbArtworkFrame.classList.remove('zoomed');
    lbZoomToggle.classList.remove('active');
  }

  function openLightbox(index) {
    lightboxIndex = index;
    updateLightboxView();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function stepLightbox(dir) {
    if (!filteredWorks.length) return;
    lightboxIndex = (lightboxIndex + dir + filteredWorks.length) % filteredWorks.length;
    updateLightboxView();
  }

  document.getElementById('lbClose')?.addEventListener('click', closeLightbox);
  lightboxBackdrop?.addEventListener('click', closeLightbox);
  document.getElementById('lbPrev')?.addEventListener('click', () => stepLightbox(-1));
  document.getElementById('lbNext')?.addEventListener('click', () => stepLightbox(1));

  lbGridToggle?.addEventListener('click', () => {
    const active = lbArtworkFrame.classList.toggle('show-grid');
    lbGridToggle.classList.toggle('active', active);
  });

  function toggleZoom() {
    const zoomed = lbArtworkFrame.classList.toggle('zoomed');
    lbZoomToggle.classList.toggle('active', zoomed);
  }
  lbZoomToggle?.addEventListener('click', toggleZoom);
  lbArtworkFrame?.addEventListener('click', toggleZoom);

  window.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') stepLightbox(1);
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key.toLowerCase() === 'g') lbGridToggle.click();
    if (e.key.toLowerCase() === 'z') toggleZoom();
  });

  // -------------------- INTERACTIVE COLLAGE SANDBOX --------------------
  const sandboxBoard = document.getElementById('sandboxBoard');
  const sandboxCoords = document.getElementById('sandboxCoords');
  const stickers = Array.from(document.querySelectorAll('#sandboxBoard .sticker'));
  let topZ = 20;

  function placeStickersFromDefaults() {
    stickers.forEach((st, i) => {
      st.style.left = `${st.dataset.x}%`;
      st.style.top = `${st.dataset.y}%`;
      st.style.transform = `rotate(${st.dataset.rot || 0}deg)`;
      st.style.zIndex = String(10 + i);
    });
  }
  placeStickersFromDefaults();

  stickers.forEach((st, idx) => {
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;
    let isDragging = false;

    st.addEventListener('pointerdown', (e) => {
      isDragging = true;
      topZ += 1;
      st.style.zIndex = String(topZ);
      st.classList.add('dragging');
      st.setPointerCapture(e.pointerId);

      const boardRect = sandboxBoard.getBoundingClientRect();
      const stRect = st.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      origLeft = stRect.left - boardRect.left;
      origTop = stRect.top - boardRect.top;

      if (sandboxCoords) {
        sandboxCoords.textContent = `ACTIVE LAYER: #0${idx + 1} · DRAGGING`;
      }
    });

    st.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const boardRect = sandboxBoard.getBoundingClientRect();
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      const maxLeft = boardRect.width - st.offsetWidth;
      const maxTop = boardRect.height - st.offsetHeight;
      const nextLeft = Math.max(-20, Math.min(maxLeft + 20, origLeft + dx));
      const nextTop = Math.max(-20, Math.min(maxTop + 20, origTop + dy));

      st.style.left = `${(nextLeft / boardRect.width) * 100}%`;
      st.style.top = `${(nextTop / boardRect.height) * 100}%`;

      if (sandboxCoords) {
        sandboxCoords.textContent = `LAYER #0${idx + 1} · X:${Math.round(nextLeft)} Y:${Math.round(nextTop)}`;
      }
    });

    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      st.classList.remove('dragging');
    };
    st.addEventListener('pointerup', endDrag);
    st.addEventListener('pointercancel', endDrag);
  });

  // Backdrop Swatches
  document.querySelectorAll('.swatch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      sandboxBoard.className = `sandbox-board bg-${btn.dataset.bg}`;
    });
  });

  // Shuffle & Reset
  document.getElementById('shuffleCanvasBtn')?.addEventListener('click', () => {
    stickers.forEach((st) => {
      const rx = 6 + Math.random() * 68;
      const ry = 6 + Math.random() * 48;
      const rot = (Math.random() * 18 - 9).toFixed(1);
      st.style.transition = 'left 0.55s cubic-bezier(0.22, 1, 0.36, 1), top 0.55s cubic-bezier(0.22, 1, 0.36, 1), transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
      st.style.left = `${rx}%`;
      st.style.top = `${ry}%`;
      st.style.transform = `rotate(${rot}deg)`;
      setTimeout(() => { st.style.transition = ''; }, 580);
    });
    showToast('✦ Collage shuffled!');
  });

  document.getElementById('resetCanvasBtn')?.addEventListener('click', () => {
    stickers.forEach((st) => {
      st.style.transition = 'left 0.45s cubic-bezier(0.22, 1, 0.36, 1), top 0.45s cubic-bezier(0.22, 1, 0.36, 1), transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)';
      setTimeout(() => { st.style.transition = ''; }, 480);
    });
    placeStickersFromDefaults();
    showToast('Canvas reset to studio default');
  });

  // -------------------- COPY EMAIL & CONTACT BRIEF FORM --------------------
  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch {}
    document.body.removeChild(ta);
    showToast(successMsg);
  }

  document.querySelectorAll('.copy-email-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const email = btn.dataset.email || 'escotofr@gmail.com';
      copyText(email, `✦ Copied ${email} to clipboard!`);
    });
  });

  document.querySelectorAll('.topic-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.topic-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      selectedTopic = pill.dataset.topic;
    });
  });

  const briefForm = document.getElementById('briefForm');
  briefForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('senderName').value.trim();
    const msg = document.getElementById('senderMsg').value.trim();
    if (!name || !msg) return;

    const subject = encodeURIComponent(`[Portfolio Inquiry · ${selectedTopic}] Hi Cheska — from ${name}`);
    const body = encodeURIComponent(`Hi Cheska!\n\nTopic: ${selectedTopic}\nFrom: ${name}\n\n${msg}\n`);
    window.location.href = `mailto:escotofr@gmail.com?subject=${subject}&body=${body}`;
    showToast('✦ Opening your email client for Cheska!');
  });
})();
