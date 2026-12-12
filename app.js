(() => {
  'use strict';

  const TONE_CYCLE = [
    'periwinkle',
    'terracotta',
    'ochre',
    'teal',
    'sage',
    'plum',
    'pine',
  ];
  const VALID_TONES = new Set(TONE_CYCLE);

  const heroTrackEl = document.getElementById('inicio');
  const heroStickyEl = heroTrackEl ? heroTrackEl.querySelector('.hero-sticky') : null;
  const heroChromeEl = document.getElementById('heroChrome');
  const heroFirstEl = document.getElementById('heroNameFirst');
  const heroLastEl = document.getElementById('heroNameLast');
  const heroSlabEl = document.getElementById('heroSlab');
  const heroSlabInnerEl = document.getElementById('heroSlabInner');

  const cvSectionEl = document.getElementById('cv');
  const projectsSectionEl = document.getElementById('proyectos');
  const filterBarEl = document.getElementById('filterBar');
  const projectsListEl = document.getElementById('projectsList');
  const rollerCounterEl = document.getElementById('rollerCounter');
  const rollerA11yEl = document.getElementById('rollerA11yLabel');

  const copyBtnEl = document.getElementById('copyEmailBtn');
  const copyStatusEl = document.getElementById('copyEmailStatus');

  const navLinks = Array.from(document.querySelectorAll('[data-nav-section]'));
  const rollerSlots = {
    numTens: document.querySelector('[data-slot="num-tens"]'),
    numUnits: document.querySelector('[data-slot="num-units"]'),
    denTens: document.querySelector('[data-slot="den-tens"]'),
    denUnits: document.querySelector('[data-slot="den-units"]'),
  };

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionQuery.matches;

  let vh = window.innerHeight || 900;
  let vw = window.innerWidth || 1440;
  let isMobileHero = vw < 768;
  let isMobileCard = vw < 900;

  let heroMetrics = { top: 0, span: 1, startY: 500 };
  let sectionTops = { inicio: 0, cv: 0, proyectos: 0 };
  let activeNavSection = '';
  let slabInteractive = false;

  let allProjects = [];
  let activeCategory = 'all';
  let cardItems = [];
  let forceAllCardTransform = true;
  let rafPending = false;

  const rollerState = {
    numTens: -1,
    numUnits: -1,
    denTens: -1,
    denUnits: -1,
    a11yText: '',
  };

  function clamp(value, min, max) {
    return value < min ? min : value > max ? max : value;
  }

  function pad2(n) {
    return String(clamp(n, 0, 99)).padStart(2, '0');
  }

  function initRollerTracks() {
    Object.values(rollerSlots).forEach((track) => {
      if (!track || track.childElementCount > 0) return;
      const frag = document.createDocumentFragment();
      for (let d = 0; d <= 9; d += 1) {
        const digit = document.createElement('span');
        digit.className = 'roller-digit';
        digit.textContent = String(d);
        frag.appendChild(digit);
      }
      track.appendChild(frag);
    });
  }

  function setRollerDigit(key, digit) {
    if (rollerState[key] === digit) return;
    rollerState[key] = digit;
    const track = rollerSlots[key];
    if (track) {
      track.style.transform = `translate3d(0, ${(-digit * 10).toFixed(1)}%, 0)`;
    }
  }

  function updateRoller(activeZeroIndex, total) {
    const safeTotal = clamp(total, 0, 99);
    const displayIndex = safeTotal > 0 ? clamp(activeZeroIndex + 1, 1, safeTotal) : 0;

    const numTens = Math.floor(displayIndex / 10);
    const numUnits = displayIndex % 10;
    const denTens = Math.floor(safeTotal / 10);
    const denUnits = safeTotal % 10;

    setRollerDigit('numTens', numTens);
    setRollerDigit('numUnits', numUnits);
    setRollerDigit('denTens', denTens);
    setRollerDigit('denUnits', denUnits);

    const a11yText = `${pad2(displayIndex)} / ${pad2(safeTotal)}`;
    if (rollerA11yEl && rollerState.a11yText !== a11yText) {
      rollerState.a11yText = a11yText;
      rollerA11yEl.textContent = a11yText;
    }
    if (rollerCounterEl) {
      rollerCounterEl.setAttribute('aria-label', `Proyecto ${displayIndex} de ${safeTotal}`);
    }
  }

  function clearHeroInlineStyles() {
    if (heroChromeEl) {
      heroChromeEl.style.transform = '';
      heroChromeEl.style.opacity = '';
    }
    if (heroFirstEl) {
      heroFirstEl.style.transform = '';
      heroFirstEl.style.opacity = '';
    }
    if (heroLastEl) {
      heroLastEl.style.transform = '';
      heroLastEl.style.opacity = '';
    }
    if (heroSlabEl) {
      heroSlabEl.style.transform = '';
      heroSlabEl.style.clipPath = '';
      heroSlabEl.classList.add('is-interactive');
      slabInteractive = true;
    }
    if (heroSlabInnerEl) {
      heroSlabInnerEl.style.transform = '';
      heroSlabInnerEl.style.opacity = '';
    }
  }

  function clearCardInlineStyles() {
    cardItems.forEach((item) => {
      item.card.style.transform = '';
      item.card.style.opacity = '';
      if (item.img && item.img.isConnected) {
        item.img.style.transform = '';
      }
    });
  }

  function measureLayout() {
    const scrollY = window.scrollY;
    vh = window.innerHeight || 900;
    vw = window.innerWidth || 1440;
    isMobileHero = vw < 768;
    isMobileCard = vw < 900;

    if (heroTrackEl && heroStickyEl && heroSlabEl) {
      const heroRect = heroTrackEl.getBoundingClientRect();
      heroMetrics.top = heroRect.top + scrollY;
      heroMetrics.span = Math.max(1, heroTrackEl.offsetHeight - vh);

      if (!reducedMotion) {
        const prevTransform = heroSlabEl.style.transform;
        heroSlabEl.style.transform = 'none';
        const stickyRect = heroStickyEl.getBoundingClientRect();
        const slabRect = heroSlabEl.getBoundingClientRect();
        heroSlabEl.style.transform = prevTransform;

        const slabRestTop = slabRect.top - stickyRect.top;
        const peek = isMobileHero ? 68 : 86;
        heroMetrics.startY = Math.max(0, vh - peek - slabRestTop);
      }
    }

    if (heroTrackEl) {
      sectionTops.inicio = heroMetrics.top;
    }
    if (cvSectionEl) {
      sectionTops.cv = cvSectionEl.getBoundingClientRect().top + scrollY;
    }
    if (projectsSectionEl) {
      sectionTops.proyectos = projectsSectionEl.getBoundingClientRect().top + scrollY;
    }

    cardItems.forEach((item) => {
      const slotRect = item.slot.getBoundingClientRect();
      item.centerDocY = slotRect.top + scrollY + slotRect.height * 0.5;
    });

    forceAllCardTransform = true;
  }

  function updateNavHighlight(scrollY) {
    const probe = scrollY + vh * 0.35;
    let nextSection = 'inicio';
    if (projectsSectionEl && probe >= sectionTops.proyectos) {
      nextSection = 'proyectos';
    } else if (cvSectionEl && probe >= sectionTops.cv) {
      nextSection = 'cv';
    }

    if (nextSection === activeNavSection) return;
    activeNavSection = nextSection;
    navLinks.forEach((link) => {
      const isActive = link.dataset.navSection === nextSection;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateHero(scrollY) {
    if (!heroTrackEl || !heroSlabEl || !heroSlabInnerEl) return;
    if (reducedMotion) {
      clearHeroInlineStyles();
      return;
    }

    const p = clamp((scrollY - heroMetrics.top) / heroMetrics.span, 0, 1);

    if (heroChromeEl) {
      const tChrome = clamp(p / 0.25, 0, 1);
      const eChrome = 1 - (1 - tChrome) * (1 - tChrome);
      heroChromeEl.style.opacity = (1 - eChrome).toFixed(4);
      heroChromeEl.style.transform = `translate3d(0, ${(-14 * eChrome).toFixed(2)}px, 0)`;
    }

    if (heroFirstEl && heroLastEl) {
      const tName = clamp(p / 0.58, 0, 1);
      const eName = 1 - Math.pow(1 - tName, 2.2);
      const nameScale = 1 + 0.07 * eName;
      const nameOpacity = 1 - 0.94 * eName;
      const xShift = 14 * eName;
      const yShift = -3 * eName;
      const scaleStr = nameScale.toFixed(4);
      const opStr = nameOpacity.toFixed(4);

      heroFirstEl.style.transform = `translate3d(${(-xShift).toFixed(3)}vw, ${yShift.toFixed(3)}vh, 0) scale3d(${scaleStr}, ${scaleStr}, 1)`;
      heroLastEl.style.transform = `translate3d(${xShift.toFixed(3)}vw, ${yShift.toFixed(3)}vh, 0) scale3d(${scaleStr}, ${scaleStr}, 1)`;
      heroFirstEl.style.opacity = opStr;
      heroLastEl.style.opacity = opStr;
    }

    const tSlab = clamp((p - 0.06) / 0.66, 0, 1);
    const eSlab = tSlab * tSlab * (3 - 2 * tSlab);
    const slabY = heroMetrics.startY * (1 - eSlab);
    const slabScale = 0.94 + 0.06 * eSlab;
    const slabInset = 3 * (1 - eSlab);
    const slabRadius = isMobileHero ? 24 : 36;

    heroSlabEl.style.transform = `translate3d(0, ${slabY.toFixed(2)}px, 0) scale3d(${slabScale.toFixed(4)}, ${slabScale.toFixed(4)}, 1)`;
    heroSlabEl.style.clipPath = `inset(0% ${slabInset.toFixed(3)}% 0% ${slabInset.toFixed(3)}% round ${slabRadius}px)`;

    const tInner = clamp((p - 0.28) / 0.48, 0, 1);
    const eInner = 1 - Math.pow(1 - tInner, 3);
    heroSlabInnerEl.style.transform = `translate3d(0, ${(28 * (1 - eInner)).toFixed(2)}px, 0)`;
    heroSlabInnerEl.style.opacity = eInner.toFixed(4);

    const shouldBeInteractive = p >= 0.32;
    if (shouldBeInteractive !== slabInteractive) {
      slabInteractive = shouldBeInteractive;
      heroSlabEl.classList.toggle('is-interactive', shouldBeInteractive);
    }
  }

  function applyCardTransform(item, d) {
    const absD = Math.abs(d);
    let e = 0;
    if (absD > 0.16) {
      const t = (absD - 0.16) / 0.84;
      const sm = t * t * (3 - 2 * t);
      e = (d < 0 ? -1 : 1) * sm;
    }

    const maxAngle = isMobileCard ? 5.5 : 12.5;
    const maxScaleDrop = isMobileCard ? 0.03 : 0.055;
    const maxOpacityDrop = isMobileCard ? 0.16 : 0.26;
    const imgScale = 1.055;
    const imgParallaxAmp = isMobileCard ? 4 : vw < 1260 ? 5 : 8;

    const absE = Math.abs(e);
    const angle = -e * maxAngle;
    const s = 1 - absE * maxScaleDrop;
    const op = 1 - absE * maxOpacityDrop;
    const sStr = s.toFixed(4);

    item.card.style.transform = `perspective(1400px) rotateX(${angle.toFixed(3)}deg) scale3d(${sStr}, ${sStr}, 1)`;
    item.card.style.opacity = op.toFixed(4);

    if (item.img && item.img.isConnected) {
      const py = -e * imgParallaxAmp;
      item.img.style.transform = `translate3d(0, ${py.toFixed(2)}px, 0) scale(${imgScale})`;
    }
  }

  function updateCards(scrollY) {
    if (cardItems.length === 0) {
      updateRoller(0, 0);
      return;
    }

    const viewportCenterY = vh * 0.5;
    const denom = Math.max(1, vh * 0.58);
    let bestIndex = 0;
    let bestAbsDist = Infinity;

    for (let i = 0; i < cardItems.length; i += 1) {
      const item = cardItems[i];
      const cardCenterY = item.centerDocY - scrollY;
      const dist = Math.abs(cardCenterY - viewportCenterY);
      if (dist < bestAbsDist) {
        bestAbsDist = dist;
        bestIndex = i;
      }

      if (reducedMotion) continue;
      if (!item.visible && !forceAllCardTransform) continue;

      const rawD = (cardCenterY - viewportCenterY) / denom;
      applyCardTransform(item, clamp(rawD, -1, 1));
    }

    forceAllCardTransform = false;
    updateRoller(bestIndex, cardItems.length);
  }

  function tick() {
    rafPending = false;
    const scrollY = window.scrollY;
    updateNavHighlight(scrollY);
    updateHero(scrollY);
    updateCards(scrollY);
  }

  function scheduleTick() {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(tick);
  }

  let cardObserver = null;
  let slotToItem = new WeakMap();
  function setupCardObserver() {
    if (cardObserver) {
      cardObserver.disconnect();
    }
    slotToItem = new WeakMap();
    cardItems.forEach((item) => {
      slotToItem.set(item.slot, item);
    });

    if (!('IntersectionObserver' in window)) {
      cardItems.forEach((item) => {
        item.visible = true;
      });
      return;
    }

    cardObserver = new IntersectionObserver(
      (entries) => {
        let becameVisible = false;
        entries.forEach((entry) => {
          const item = slotToItem.get(entry.target);
          if (!item) return;
          if (entry.isIntersecting) {
            if (!item.visible) {
              becameVisible = true;
            }
            item.visible = true;
          } else {
            item.visible = false;
            if (!reducedMotion) {
              const rootCenter = entry.rootBounds
                ? entry.rootBounds.top + entry.rootBounds.height * 0.5
                : vh * 0.5;
              const cardCenter = entry.boundingClientRect.top + entry.boundingClientRect.height * 0.5;
              applyCardTransform(item, cardCenter < rootCenter ? -1 : 1);
            }
          }
        });
        if (becameVisible) {
          scheduleTick();
        }
      },
      { rootMargin: '140px 0px 140px 0px', threshold: 0 }
    );

    cardItems.forEach((item) => {
      cardObserver.observe(item.slot);
    });
  }

  function deriveMonogram(title) {
    const words = String(title || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }
    if (words.length === 1) {
      return words[0].slice(0, 2).toUpperCase();
    }
    return 'AS';
  }

  function createPlateGridSvg() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'plate-grid-svg');
    svg.setAttribute('viewBox', '0 0 400 225');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');

    const xs = [100, 200, 300];
    const ys = [75, 150];
    const dParts = [];
    xs.forEach((x) => dParts.push(`M${x} 0V225`));
    ys.forEach((y) => dParts.push(`M0 ${y}H400`));

    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', dParts.join(' '));
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1');
    svg.appendChild(path);
    return svg;
  }

  function createEditorialPlate(project) {
    const plate = document.createElement('div');
    plate.className = 'editorial-plate';
    plate.appendChild(createPlateGridSvg());

    const label = document.createElement('span');
    label.className = 'plate-label';
    label.textContent = project.plateLabel || project.id || 'sabalab.es';
    plate.appendChild(label);

    const monogram = document.createElement('span');
    monogram.className = 'plate-monogram';
    monogram.textContent = project.monogram || deriveMonogram(project.title);
    plate.appendChild(monogram);

    const footer = document.createElement('span');
    footer.className = 'plate-footer';
    footer.textContent = project.stack || project.tag || 'sabalab.es';
    plate.appendChild(footer);

    return plate;
  }

  function createActionPill(href, label, variantClass) {
    const link = document.createElement('a');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = `pill-btn ${variantClass}`;
    link.textContent = label;
    return link;
  }

  function buildProjectSlot(project, index) {
    const slot = document.createElement('div');
    slot.className = 'project-slot';

    const tone = VALID_TONES.has(project.tone)
      ? project.tone
      : TONE_CYCLE[index % TONE_CYCLE.length];

    const card = document.createElement('article');
    card.className = 'project-card';
    card.dataset.tone = tone;
    card.dataset.parity = index % 2 === 0 ? 'odd' : 'even';

    const media = document.createElement('div');
    media.className = 'project-media';

    const primaryHref = project.url || project.repo || '';
    let mediaTarget = media;
    if (primaryHref) {
      const mediaLink = document.createElement('a');
      mediaLink.href = primaryHref;
      mediaLink.target = '_blank';
      mediaLink.rel = 'noopener noreferrer';
      mediaLink.className = 'project-media-link';
      mediaLink.setAttribute('aria-label', `Abrir ${project.title || 'proyecto'}`);
      media.appendChild(mediaLink);
      mediaTarget = mediaLink;
    }

    let imgEl = null;
    if (project.image) {
      imgEl = document.createElement('img');
      imgEl.src = project.image;
      imgEl.alt = `Vista previa de ${project.title || 'aplicación'}`;
      imgEl.width = 1200;
      imgEl.height = 675;
      imgEl.loading = 'lazy';
      imgEl.decoding = 'async';
      mediaTarget.appendChild(imgEl);
    } else {
      mediaTarget.appendChild(createEditorialPlate(project));
    }

    const copy = document.createElement('div');
    copy.className = 'project-copy';

    const meta = document.createElement('p');
    meta.className = 'project-meta';
    meta.textContent = [project.tag, project.year].filter(Boolean).join(' · ');
    copy.appendChild(meta);

    const title = document.createElement('h3');
    title.className = 'project-title';
    title.textContent = project.title || 'Proyecto';
    copy.appendChild(title);

    if (project.summary) {
      const summary = document.createElement('p');
      summary.className = 'project-summary';
      summary.textContent = project.summary;
      copy.appendChild(summary);
    }

    if (project.url || project.repo) {
      const actions = document.createElement('div');
      actions.className = 'project-actions';
      if (project.url) {
        actions.appendChild(createActionPill(project.url, 'Abrir app ↗', 'card-pill-primary'));
      }
      if (project.repo) {
        actions.appendChild(
          createActionPill(
            project.repo,
            'Código ↗',
            project.url ? 'card-pill-secondary' : 'card-pill-primary'
          )
        );
      }
      copy.appendChild(actions);
    }

    card.appendChild(media);
    card.appendChild(copy);
    slot.appendChild(card);

    const item = {
      slot,
      card,
      img: imgEl,
      index,
      centerDocY: 0,
      visible: false,
    };

    if (imgEl) {
      imgEl.addEventListener(
        'error',
        () => {
          item.img = null;
          mediaTarget.replaceChildren(createEditorialPlate(project));
        },
        { once: true }
      );
    }

    return item;
  }

  function renderProjects(categoryId) {
    if (!projectsListEl) return;

    activeCategory = categoryId || 'all';
    const filtered =
      activeCategory === 'all'
        ? allProjects
        : allProjects.filter((proj) => proj.category === activeCategory);

    cardItems = [];
    projectsListEl.setAttribute('aria-busy', 'false');

    if (filtered.length === 0) {
      const emptyBox = document.createElement('div');
      emptyBox.className = 'projects-fallback-msg';

      const msg = document.createElement('span');
      msg.textContent = 'No hay aplicaciones en esta categoría todavía.';
      emptyBox.appendChild(msg);

      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'pill-btn pill-btn-outline';
      resetBtn.textContent = 'Ver todos';
      resetBtn.addEventListener('click', () => setCategoryFilter('all'));
      emptyBox.appendChild(resetBtn);

      projectsListEl.replaceChildren(emptyBox);
      updateRoller(0, 0);
      measureLayout();
      scheduleTick();
      return;
    }

    const frag = document.createDocumentFragment();
    filtered.forEach((project, index) => {
      const item = buildProjectSlot(project, index);
      cardItems.push(item);
      frag.appendChild(item.slot);
    });

    projectsListEl.replaceChildren(frag);
    setupCardObserver();
    measureLayout();
    if (reducedMotion) {
      clearCardInlineStyles();
    }
    scheduleTick();
  }

  function setCategoryFilter(categoryId) {
    activeCategory = categoryId;
    if (filterBarEl) {
      const buttons = filterBarEl.querySelectorAll('.filter-link');
      buttons.forEach((btn) => {
        const isCurrent = btn.dataset.filter === categoryId;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
      });
    }
    renderProjects(categoryId);
  }

  function renderCategories(categories) {
    if (!filterBarEl || !Array.isArray(categories) || categories.length === 0) return;
    const frag = document.createDocumentFragment();
    categories.forEach((cat, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isActive = cat.id === activeCategory || (idx === 0 && !activeCategory);
      btn.className = `filter-link${isActive ? ' is-active' : ''}`;
      btn.dataset.filter = cat.id;
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      btn.textContent = cat.label;
      frag.appendChild(btn);
    });
    filterBarEl.replaceChildren(frag);
  }

  function renderLoadError() {
    if (!projectsListEl) return;
    projectsListEl.setAttribute('aria-busy', 'false');

    const box = document.createElement('div');
    box.className = 'projects-fallback-msg';

    const msg = document.createElement('span');
    msg.textContent = 'No se pudo cargar el catálogo de aplicaciones.';
    box.appendChild(msg);

    const actions = document.createElement('div');
    actions.className = 'slab-actions';
    actions.style.marginTop = '0';

    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'pill-btn pill-btn-light';
    retryBtn.textContent = 'Reintentar';
    retryBtn.addEventListener('click', loadProjects);
    actions.appendChild(retryBtn);

    actions.appendChild(
      createActionPill('https://github.com/PoliAdrian', 'GitHub ↗', 'pill-btn-outline')
    );

    box.appendChild(actions);
    projectsListEl.replaceChildren(box);
    updateRoller(0, 0);
  }

  async function loadProjects() {
    if (!projectsListEl) return;
    projectsListEl.setAttribute('aria-busy', 'true');
    try {
      const res = await fetch('/projects.json', { cache: 'no-cache' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      if (Array.isArray(data.categories)) {
        renderCategories(data.categories);
      }

      const rawList = Array.isArray(data.projects) ? data.projects : [];
      allProjects = rawList
        .map((proj, idx) => ({ proj, idx }))
        .filter(({ proj }) => proj && proj.hidden !== true)
        .sort((a, b) => {
          const orderA = Number.isFinite(Number(a.proj.order))
            ? Number(a.proj.order)
            : Number.MAX_SAFE_INTEGER;
          const orderB = Number.isFinite(Number(b.proj.order))
            ? Number(b.proj.order)
            : Number.MAX_SAFE_INTEGER;
          return orderA !== orderB ? orderA - orderB : a.idx - b.idx;
        })
        .map(({ proj }) => proj);

      renderProjects(activeCategory);
    } catch (_err) {
      renderLoadError();
    }
  }

  function setupClipboard() {
    if (!copyBtnEl) return;
    let resetTimer = 0;

    copyBtnEl.addEventListener('click', async () => {
      const email = copyBtnEl.dataset.copy || 'policorreoadri@gmail.com';
      let copied = false;

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch (_err) {
          copied = false;
        }
      }

      if (!copied) {
        const helper = document.createElement('textarea');
        helper.value = email;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        try {
          copied = document.execCommand('copy');
        } catch (_err) {
          copied = false;
        }
        document.body.removeChild(helper);
      }

      if (copyStatusEl) {
        copyStatusEl.textContent = copied
          ? `Correo copiado: ${email}`
          : `Correo: ${email}`;
      }

      copyBtnEl.textContent = copied ? 'Correo copiado' : email;
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        copyBtnEl.textContent = 'Copiar correo';
      }, 2600);
    });
  }

  function setupEvents() {
    if (filterBarEl) {
      filterBarEl.addEventListener('click', (event) => {
        const target = event.target.closest('.filter-link');
        if (!target || !target.dataset.filter) return;
        setCategoryFilter(target.dataset.filter);
      });
    }

    if (heroSlabEl) {
      heroSlabEl.addEventListener('focusin', () => {
        if (reducedMotion || !heroTrackEl) return;
        const p = clamp((window.scrollY - heroMetrics.top) / heroMetrics.span, 0, 1);
        if (p < 0.45) {
          window.scrollTo({
            top: heroMetrics.top + heroMetrics.span * 0.78,
            behavior: 'smooth',
          });
        }
      });
    }

    window.addEventListener('scroll', scheduleTick, { passive: true });
    window.addEventListener(
      'resize',
      () => {
        measureLayout();
        scheduleTick();
      },
      { passive: true }
    );

    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => {
        measureLayout();
        scheduleTick();
      });
      if (heroTrackEl) ro.observe(heroTrackEl);
      if (heroSlabEl) ro.observe(heroSlabEl);
      if (projectsListEl) ro.observe(projectsListEl);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        measureLayout();
        scheduleTick();
      });
    }

    const onMotionChange = (event) => {
      reducedMotion = event.matches;
      if (reducedMotion) {
        clearHeroInlineStyles();
        clearCardInlineStyles();
      }
      measureLayout();
      scheduleTick();
    };

    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', onMotionChange);
    } else if (typeof motionQuery.addListener === 'function') {
      motionQuery.addListener(onMotionChange);
    }
  }

  initRollerTracks();
  setupClipboard();
  setupEvents();
  measureLayout();
  tick();
  loadProjects();
})();
