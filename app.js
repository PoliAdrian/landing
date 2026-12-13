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
  const heroPortalEl = document.getElementById('heroPortal');
  const portalKickerEl = heroPortalEl ? heroPortalEl.querySelector('.portal-kicker') : null;
  const portalLines = Array.from(document.querySelectorAll('[data-portal-line]'));
  const heroDeckEl = document.getElementById('heroDeck');
  const awardCard1El = document.getElementById('awardCard1');
  const awardCard2El = document.getElementById('awardCard2');
  const awardCard3El = document.getElementById('awardCard3');
  const heroSlabEl = document.getElementById('heroSlab');
  const heroSlabInnerEl = document.getElementById('heroSlabInner');
  const progressHudEl = document.getElementById('heroProgressHud');
  const progressChapterEl = document.getElementById('heroProgressChapter');
  const progressFillEl = document.getElementById('heroProgressFill');
  const progressPctEl = document.getElementById('heroProgressPct');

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

  let heroMetrics = { top: 0, span: 1 };
  let sectionTops = { inicio: 0, cv: 0, proyectos: 0 };
  let activeNavSection = '';
  let activeHeroLayer = '';
  let lastProgressChapter = '';
  let lastProgressPct = '';
  let lastHudInverted = null;
  let heroJumpLock = false;
  let heroJumpTimer = 0;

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

  function phase(p, start, end) {
    return clamp((p - start) / (end - start), 0, 1);
  }

  function smoothstep(t) {
    return t * t * (3 - 2 * t);
  }

  function easeOut3(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function setHeroInteractiveLayer(layer) {
    if (activeHeroLayer === layer) return;
    activeHeroLayer = layer;
    if (awardCard1El) awardCard1El.classList.toggle('is-interactive', layer === 'card1');
    if (awardCard2El) awardCard2El.classList.toggle('is-interactive', layer === 'card2');
    if (awardCard3El) awardCard3El.classList.toggle('is-interactive', layer === 'card3');
    if (heroSlabEl) heroSlabEl.classList.toggle('is-interactive', layer === 'slab');
  }

  function clearHeroInlineStyles() {
    [heroChromeEl, heroFirstEl, heroLastEl, heroPortalEl, portalKickerEl, heroDeckEl, awardCard1El, awardCard2El, awardCard3El, heroSlabEl, heroSlabInnerEl, progressHudEl, progressFillEl, ...portalLines].forEach((el) => {
      if (!el) return;
      el.style.transform = '';
      el.style.opacity = '';
      el.style.clipPath = '';
    });
    activeHeroLayer = 'all';
    if (awardCard1El) awardCard1El.classList.add('is-interactive');
    if (awardCard2El) awardCard2El.classList.add('is-interactive');
    if (awardCard3El) awardCard3El.classList.add('is-interactive');
    if (heroSlabEl) heroSlabEl.classList.add('is-interactive');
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

    if (heroTrackEl && heroStickyEl) {
      const heroRect = heroTrackEl.getBoundingClientRect();
      heroMetrics.top = heroRect.top + scrollY;
      heroMetrics.span = Math.max(1, heroTrackEl.offsetHeight - vh);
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

  function renderDeckCard(el, p, enterStart, enterEnd, entryRot, push1Start, push1End, push1Rot, push2Start, push2End) {
    if (!el) return;
    if (p <= enterStart) {
      el.style.transform = `translate3d(0, 106vh, 0) scale3d(0.95, 0.95, 1) rotateZ(${entryRot.toFixed(2)}deg)`;
      el.style.opacity = '0';
      return;
    }

    const tIn = easeOut3(phase(p, enterStart, enterEnd));
    let yVh = 106 * (1 - tIn);
    let rot = entryRot * (1 - tIn);
    let scale = 0.95 + 0.05 * tIn;
    let op = clamp(tIn * 2.6, 0, 1);

    if (push1Start !== null) {
      const p1 = smoothstep(phase(p, push1Start, push1End));
      yVh -= 2.2 * p1;
      scale -= 0.065 * p1;
      rot += push1Rot * p1;
      op *= 1 - 0.42 * p1;
    }

    if (push2Start !== null) {
      const p2 = smoothstep(phase(p, push2Start, push2End));
      yVh -= 2.0 * p2;
      scale -= 0.06 * p2;
      rot += -0.8 * p2;
      op *= 1 - 0.56 * p2;
    }

    const sStr = scale.toFixed(4);
    el.style.transform = `translate3d(0, ${yVh.toFixed(2)}vh, 0) scale3d(${sStr}, ${sStr}, 1) rotateZ(${rot.toFixed(3)}deg)`;
    el.style.opacity = op.toFixed(4);
  }

  function updateHero(scrollY) {
    if (!heroTrackEl || !heroSlabEl || !heroSlabInnerEl || heroJumpLock) return;
    if (reducedMotion) {
      clearHeroInlineStyles();
      return;
    }

    const p = clamp((scrollY - heroMetrics.top) / heroMetrics.span, 0, 1);

    // Act 1A: Monumental Name Zoom-Through
    if (heroChromeEl) {
      const eChrome = easeOut3(phase(p, 0, 0.10));
      heroChromeEl.style.opacity = (1 - eChrome).toFixed(4);
      heroChromeEl.style.transform = `translate3d(0, ${(-18 * eChrome).toFixed(2)}px, 0)`;
    }

    if (heroFirstEl && heroLastEl) {
      const eZoom = Math.pow(phase(p, 0, 0.22), 1.35);
      const nameScale = 1 + 2.2 * eZoom;
      const nameFade = smoothstep(phase(p, 0.08, 0.22));
      const nameOpacity = 1 - nameFade;
      const xShift = 18 * eZoom;
      const yShift = 20 * eZoom;
      const scaleStr = nameScale.toFixed(4);
      const opStr = nameOpacity.toFixed(4);

      heroFirstEl.style.transform = `translate3d(${(-xShift).toFixed(3)}vw, ${(-yShift).toFixed(3)}vh, 0) scale3d(${scaleStr}, ${scaleStr}, 1)`;
      heroLastEl.style.transform = `translate3d(${xShift.toFixed(3)}vw, ${yShift.toFixed(3)}vh, 0) scale3d(${scaleStr}, ${scaleStr}, 1)`;
      heroFirstEl.style.opacity = opStr;
      heroLastEl.style.opacity = opStr;
    }

    // Act 1B: Full-Bleed Periwinkle Portal + Staggered Manifesto
    if (heroPortalEl) {
      const eExp = smoothstep(phase(p, 0.02, 0.20));
      const eRet = smoothstep(phase(p, 0.27, 0.35));

      if (eRet > 0) {
        const clipV = 4 * eRet;
        const clipR = (isMobileHero ? 24 : 36) * eRet;
        const portalScale = (1 - 0.08 * eRet).toFixed(4);
        heroPortalEl.style.clipPath = `inset(${clipV.toFixed(2)}% ${clipV.toFixed(2)}% ${clipV.toFixed(2)}% ${clipV.toFixed(2)}% round ${clipR.toFixed(1)}px)`;
        heroPortalEl.style.transform = `scale3d(${portalScale}, ${portalScale}, 1)`;
        heroPortalEl.style.opacity = (1 - eRet).toFixed(4);
      } else {
        const cTop = (89 * (1 - eExp)).toFixed(2);
        const cSide = (38 * (1 - eExp)).toFixed(2);
        const cBot = (3 * (1 - eExp)).toFixed(2);
        const cRad = ((isMobileHero ? 24 : 40) * (1 - eExp)).toFixed(1);
        heroPortalEl.style.clipPath = `inset(${cTop}% ${cSide}% ${cBot}% ${cSide}% round ${cRad}px)`;
        heroPortalEl.style.transform = 'translate3d(0, 0, 0) scale3d(1, 1, 1)';
        heroPortalEl.style.opacity = '1';
      }

      if (portalKickerEl) {
        const eK = easeOut3(phase(p, 0.10, 0.19));
        portalKickerEl.style.opacity = eK.toFixed(4);
        portalKickerEl.style.transform = `translate3d(0, ${(22 * (1 - eK)).toFixed(2)}px, 0)`;
      }

      portalLines.forEach((line, idx) => {
        const start = 0.115 + idx * 0.028;
        const eL = easeOut3(phase(p, start, start + 0.09));
        line.style.opacity = eL.toFixed(4);
        line.style.transform = `translate3d(0, ${(34 * (1 - eL)).toFixed(2)}px, 0)`;
      });
    }

    // Act 2: Stacked 3D Awards Poster Deck
    if (heroDeckEl) {
      const eDeckExit = smoothstep(phase(p, 0.76, 0.84));
      const deckScale = (1 - 0.10 * eDeckExit).toFixed(4);
      const deckY = (-18 * eDeckExit).toFixed(2);
      heroDeckEl.style.transform = `translate3d(0, ${deckY}vh, 0) scale3d(${deckScale}, ${deckScale}, 1)`;
      heroDeckEl.style.opacity = (1 - eDeckExit).toFixed(4);
    }

    renderDeckCard(awardCard1El, p, 0.30, 0.40, 2.2, 0.47, 0.57, -1.2, 0.59, 0.69);
    renderDeckCard(awardCard2El, p, 0.47, 0.57, -2.0, 0.62, 0.70, 1.2, null, null);
    renderDeckCard(awardCard3El, p, 0.61, 0.70, 1.8, null, null, 0, null, null);

    // Act 3 & 4: Final Periwinkle Synthesis Slab -> Clean Handoff to #cv
    const eSlabIn = easeOut3(phase(p, 0.77, 0.87));
    const eHandoff = smoothstep(phase(p, 0.93, 1.00));
    const slabY = p < 0.77 ? 106 : 106 * (1 - eSlabIn) - 2.5 * eHandoff;
    const slabScale = 0.94 + 0.06 * eSlabIn - 0.04 * eHandoff;
    const slabOp = p < 0.77 ? 0 : clamp(eSlabIn * 2.2, 0, 1);

    heroSlabEl.style.transform = `translate3d(0, ${slabY.toFixed(2)}vh, 0) scale3d(${slabScale.toFixed(4)}, ${slabScale.toFixed(4)}, 1)`;
    heroSlabEl.style.opacity = slabOp.toFixed(4);

    const eInner = easeOut3(phase(p, 0.80, 0.89));
    heroSlabInnerEl.style.transform = `translate3d(0, ${(24 * (1 - eInner)).toFixed(2)}px, 0)`;
    heroSlabInnerEl.style.opacity = eInner.toFixed(4);

    let nextLayer = 'none';
    if (p >= 0.78) nextLayer = 'slab';
    else if (p >= 0.63) nextLayer = 'card3';
    else if (p >= 0.49) nextLayer = 'card2';
    else if (p >= 0.37) nextLayer = 'card1';
    setHeroInteractiveLayer(nextLayer);

    // Bottom Progress HUD
    if (progressHudEl) {
      const chapter =
        p < 0.14 ? '01 · NOMBRE' : p < 0.31 ? '02 · ENFOQUE' : p < 0.77 ? '03 · PREMIOS' : '04 · SÍNTESIS';
      if (progressChapterEl && lastProgressChapter !== chapter) {
        lastProgressChapter = chapter;
        progressChapterEl.textContent = chapter;
      }

      const pct = `${pad2(Math.round(p * 100))} %`;
      if (progressPctEl && lastProgressPct !== pct) {
        lastProgressPct = pct;
        progressPctEl.textContent = pct;
      }

      if (progressFillEl) {
        progressFillEl.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      const inverted = p >= 0.195 && p < 0.295;
      if (lastHudInverted !== inverted) {
        lastHudInverted = inverted;
        progressHudEl.classList.toggle('is-inverted', inverted);
      }

      const hudOp = 1 - smoothstep(phase(p, 0.92, 1.00));
      progressHudEl.style.opacity = hudOp.toFixed(4);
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

    const heroLayers = [
      { el: awardCard1El, targetP: 0.43 },
      { el: awardCard2El, targetP: 0.59 },
      { el: awardCard3El, targetP: 0.73 },
      { el: heroSlabEl, targetP: 0.89 },
    ];
    heroLayers.forEach(({ el, targetP }) => {
      if (!el) return;
      el.addEventListener('focusin', () => {
        if (reducedMotion || !heroTrackEl) return;
        const p = clamp((window.scrollY - heroMetrics.top) / heroMetrics.span, 0, 1);
        if (Math.abs(p - targetP) > 0.09) {
          window.scrollTo({
            top: heroMetrics.top + heroMetrics.span * targetP,
            behavior: 'smooth',
          });
        }
      });
    });

    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.getElementById(hash.slice(1));
      if (!target) return;

      const currentY = window.scrollY;
      const heroEnd = heroMetrics.top + heroMetrics.span;
      const jumpingAcrossHero =
        (currentY < heroEnd && hash !== '#inicio') ||
        (currentY > 120 && hash === '#inicio');

      if (!jumpingAcrossHero || reducedMotion || !heroStickyEl) return;

      event.preventDefault();
      window.clearTimeout(heroJumpTimer);
      heroJumpLock = true;
      heroStickyEl.classList.add('is-jumping');

      heroJumpTimer = window.setTimeout(() => {
        const top =
          hash === '#inicio'
            ? 0
            : Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY - 84));
        window.scrollTo({ top, behavior: 'instant' });
        if (window.history && typeof window.history.replaceState === 'function') {
          window.history.replaceState(null, '', hash);
        }
        heroJumpLock = false;
        measureLayout();
        tick();
        requestAnimationFrame(() => {
          heroStickyEl.classList.remove('is-jumping');
        });
      }, 150);
    });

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
