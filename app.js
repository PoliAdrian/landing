/* ==========================================================================
   sabalab.es — Adrián Sabater Perales · Motion, Canvas & Interactive Logic
   ========================================================================== */

(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const PROJECTS = [
    {
      id: "calado",
      name: "Calado",
      subtitle: "calado.sabalab.es",
      url: "https://calado.sabalab.es",
      category: "hackathon",
      categoryLabel: "Hackathon · Junction 2026",
      description:
        "Marketplace de financiación para eventos desarrollado en Junction 2026 (Espoo, Finlandia) sobre el grafo de conocimiento de Cala con citas verificadas por fuente.",
      stack: ["Expo Web", "Cala Graph", "Gemini", "Aiven"],
      context: "Junction 2026",
      actionText: "Abrir aplicación",
      icon: '<path d="M216,128a88,88,0,1,1-88-88A88.1,88.1,0,0,1,216,128Zm-88-72a72,72,0,1,0,72,72A72.08,72.08,0,0,0,128,56Zm34.72,41.28a8,8,0,0,0-10.22-1l-46.79,31.19a8,8,0,0,0-3,3l-31.19,46.79a8,8,0,0,0,11.1,11.1l46.79-31.19a8,8,0,0,0,3-3l31.19-46.79A8,8,0,0,0,162.72,97.28Z"/>',
    },
    {
      id: "finetunekit",
      name: "Finetune Kit",
      subtitle: "github.com/PoliAdrian/finetune-kit",
      url: "https://github.com/PoliAdrian/finetune-kit",
      category: "ia",
      categoryLabel: "IA y modelos",
      description:
        "Plantilla de código abierto para entrenar modelos pequeños (Gemma 270M a 4B), exportarlos a formato GGUF y ejecutarlos en CPU local con gramática JSON estricta por debajo del segundo.",
      stack: ["Python", "Gemma", "GGUF", "Constrained JSON"],
      context: "Código abierto",
      actionText: "Ver en GitHub",
      icon: '<path d="M152,96H104a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V104A8,8,0,0,0,152,96Zm-8,48H112V112h32Zm88-40a8,8,0,0,0-8-8H216V56a16,16,0,0,0-16-16H160V32a8,8,0,0,0-16,0v8H112V32a8,8,0,0,0-16,0v8H56A16,16,0,0,0,40,56V96H32a8,8,0,0,0,0,16h8v32H32a8,8,0,0,0,0,16h8v40a16,16,0,0,0,16,16H96v8a8,8,0,0,0,16,0v-8h32v8a8,8,0,0,0,16,0v-8h40a16,16,0,0,0,16-16V160h8a8,8,0,0,0,0-16h-8V112h8A8,8,0,0,0,232,104Zm-32,96H56V56H200Z"/>',
    },
    {
      id: "talentmatch",
      name: "CTDM Talent Match",
      subtitle: "talentmatch.sabalab.es",
      url: "https://talentmatch.sabalab.es",
      category: "hackathon",
      categoryLabel: "Hackathon · CDTM Valencia",
      description:
        "Prototipo para NTT DATA y CDTM Valencia que convierte briefs en lenguaje natural en requisitos estructurados y recomienda talento entre 190.000 perfiles con evidencia explicable.",
      stack: ["Python", "Docker", "Traefik", "64 MB RAM"],
      context: "CDTM × NTT DATA",
      actionText: "Abrir aplicación",
      icon: '<path d="M117.25,157.92a60,60,0,1,0-66.5,0A95.83,95.83,0,0,0,3.53,195.63a8,8,0,1,0,13.4,8.74,80,80,0,0,1,134.14,0,8,8,0,0,0,13.4-8.74A95.83,95.83,0,0,0,117.25,157.92ZM40,108a44,44,0,1,1,44,44A44.05,44.05,0,0,1,40,108Zm210.14,98.7a8,8,0,0,1-11.07-2.33A79.83,79.83,0,0,0,172,168a8,8,0,0,1,0-16,44,44,0,1,0-16.34-84.87,8,8,0,1,1-5.94-14.85,60,60,0,0,1,55.53,105.64,95.83,95.83,0,0,1,47.22,37.71A8,8,0,0,1,250.14,206.7Z"/>',
    },
    {
      id: "pitline",
      name: "Pitline",
      subtitle: "pitline.sabalab.es",
      url: "https://pitline.sabalab.es",
      category: "producto",
      categoryLabel: "Producto en vivo",
      description:
        "Aplicación web integral para talleres mecánicos con recepción de vehículos, pipeline de estados, aprobación de presupuestos en un clic, notificaciones por Telegram y chatbot en Python.",
      stack: ["FastAPI", "TypeScript", "n8n", "Telegram"],
      context: "Producto propio",
      actionText: "Abrir aplicación",
      icon: '<path d="M226.76,69a8,8,0,0,0-12.84-2.88l-40.3,37.19-17.23-3.7-3.7-17.23,37.19-40.3A8,8,0,0,0,187,29.24,72,72,0,0,0,88,96,72.34,72.34,0,0,0,94,124.94L33.79,177c-.15.13-.29.26-.43.39a32,32,0,0,0,45.26,45.26c.13-.14.26-.28.39-.43L131.06,162A72,72,0,0,0,226.76,69ZM160,152a56.14,56.14,0,0,1-27.07-7,8,8,0,0,0-9.92,1.77L67.11,211.51a16,16,0,0,1-22.62-22.62L109.18,133a8,8,0,0,0,1.77-9.93,56,56,0,0,1,58.36-82.31l-31.2,33.81a8,8,0,0,0-1.94,7.1L141.83,108a8,8,0,0,0,6.14,6.14l26.35,5.66a8,8,0,0,0,7.1-1.94l33.81-31.2A56.06,56.06,0,0,1,160,152Z"/>',
    },
    {
      id: "sherpas",
      name: "Sherpas",
      subtitle: "sherpas.sabalab.es",
      url: "https://sherpas.sabalab.es",
      category: "hackathon",
      categoryLabel: "Hackathon UPV 2026",
      description:
        "Expedición financiera interactiva con línea de vida real y alertas por Telegram, implementada en Python 3 biblioteca estándar con cero dependencias externas y 160 tests pasando.",
      stack: ["Python 3", "Alpine", "160 tests", "Telegram"],
      context: "Hackathon UPV",
      actionText: "Abrir aplicación",
      icon: '<path d="M238.94,196l-86.4-149.7a16,16,0,0,0-27.71,0L95.5,97.07,84.42,77.87a16,16,0,0,0-27.71,0L17.06,146.54,17,146.63a16,16,0,0,0,13.86,24H225.14a16,16,0,0,0,13.8-24ZM138.68,54.28,166.7,102.8H110.67ZM30.86,154.63,70.56,85.87,86.17,112.9l-24,41.73Zm49.84,0,20.73-35.83h74.51l20.73,35.83Z"/>',
    },
    {
      id: "valenbisi",
      name: "ValenBisi",
      subtitle: "valenbisi.sabalab.es",
      url: "https://valenbisi.sabalab.es",
      category: "ia",
      categoryLabel: "IA y modelos",
      description:
        "Mapa y predicción de disponibilidad de bicicletas en estaciones de ValenBisi combinando API FastAPI, modelos de series temporales Prophet entrenados e interfaz en React.",
      stack: ["FastAPI", "Prophet", "React", "Nginx"],
      context: "Datos València",
      actionText: "Abrir aplicación",
      icon: '<path d="M208,120a48,48,0,0,0-13.27,1.89L173.44,72H200a8,8,0,0,0,0-16H160a8,8,0,0,0-7.35,11.15L162.89,91H96.52L87.35,69.54A8,8,0,0,0,80,64H48a8,8,0,0,0,0,16H74.66l11.2,26.14L61.27,121.89A48,48,0,1,0,96,168a47.61,47.61,0,0,0-1.69-12.57L125.63,112h44.5l10.22,23.86A48,48,0,1,0,208,120ZM48,200a32,32,0,1,1,32-32A32,32,0,0,1,48,200Zm160,0a32,32,0,1,1,32-32A32,32,0,0,1,208,200Z"/>',
    },
    {
      id: "mercatconect",
      name: "Mercat Conect",
      subtitle: "mercatconect.sabalab.es",
      url: "https://mercatconect.sabalab.es",
      category: "producto",
      categoryLabel: "Producto en vivo",
      description:
        "Plataforma enfocada en reducir el desperdicio alimentario en los mercados municipales de València, desplegada en stack de cuatro contenedores con PostgreSQL, API y datos de muestra.",
      stack: ["PostgreSQL 16", "API", "Web", "Docker"],
      context: "Mercados València",
      actionText: "Abrir aplicación",
      icon: '<path d="M232,96a7.89,7.89,0,0,0-.3-2.2L217.35,43.6A16.07,16.07,0,0,0,202,32H54A16.07,16.07,0,0,0,38.65,43.6L24.31,93.8A7.89,7.89,0,0,0,24,96h0v16a40,40,0,0,0,16,32v64a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V144a40,40,0,0,0,16-32V96ZM54,48H202l11.42,40H42.61Zm50,56h48v8a24,24,0,0,1-48,0Zm-16,0v8a24,24,0,0,1-48,0v-8ZM200,208H56V151.2a40.57,40.57,0,0,0,8,.8,40,40,0,0,0,32-16,40,40,0,0,0,64,0,40,40,0,0,0,32,16,40.57,40.57,0,0,0,8-.8Zm16-96a24,24,0,0,1-48,0v-8h48Z"/>',
    },
  ];

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  /* ------------------------------------------------------------------------
     1. Preloader Dismissal
     ------------------------------------------------------------------------ */
  const preloader = document.getElementById("preloader");
  if (preloader) {
    const dismissPreloader = () => {
      preloader.classList.add("is-done");
    };

    if (prefersReducedMotion) {
      dismissPreloader();
    } else {
      window.addEventListener("load", () => window.setTimeout(dismissPreloader, 260), { once: true });
      window.setTimeout(dismissPreloader, 750);
    }
  }

  /* ------------------------------------------------------------------------
     2. Mobile Menu Toggle
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  function setMenuState(isOpen) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"
    );
    mobileMenu.classList.toggle("is-open", isOpen);
    mobileMenu.setAttribute("aria-hidden", String(!isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuState(!open);
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuState(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuState(false);
        menuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Architectural Drafting Hero Canvas (#heroCanvas)
     ------------------------------------------------------------------------ */
  const heroSection = document.getElementById("inicio");
  const heroCanvas = document.getElementById("heroCanvas");

  if (heroCanvas && heroSection) {
    const ctx = heroCanvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let pointerX = 0.65;
    let pointerY = 0.45;
    let smoothX = 0.65;
    let smoothY = 0.45;
    let heroVisible = true;
    let heroRaf = 0;

    const resizeHeroCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = heroSection.clientWidth;
      height = heroSection.clientHeight;
      heroCanvas.width = Math.floor(width * dpr);
      heroCanvas.height = Math.floor(height * dpr);
    };

    const drawHeroFrame = (time) => {
      if (!ctx || width === 0 || height === 0) return;

      smoothX += (pointerX - smoothX) * 0.08;
      smoothY += (pointerY - smoothY) * 0.08;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const gridStep = width < 768 ? 48 : 64;
      const offsetX = (smoothX - 0.5) * -18;
      const offsetY = (smoothY - 0.5) * -18;

      /* Subtle engineering drafting grid */
      ctx.strokeStyle = "rgba(245, 239, 230, 0.05)";
      ctx.lineWidth = 1;
      ctx.beginPath();

      for (let x = (offsetX % gridStep); x < width; x += gridStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = (offsetY % gridStep); y < height; y += gridStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      /* Signal Vermilion focal crosshair & orbital rings */
      const cx = width * (width < 768 ? 0.72 : 0.68) + (smoothX - 0.5) * 32;
      const cy = height * 0.38 + (smoothY - 0.5) * 24;
      const pulse = prefersReducedMotion ? 0 : Math.sin(time * 0.0014) * 6;
      const outerRadius = Math.min(width, height) * (width < 768 ? 0.24 : 0.22) + pulse;

      ctx.save();
      ctx.setLineDash([3, 6]);
      ctx.strokeStyle = "rgba(230, 62, 22, 0.42)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(245, 239, 230, 0.14)";
      ctx.beginPath();
      ctx.arc(cx, cy, outerRadius * 1.38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      /* Crisp intersecting axis lines */
      ctx.strokeStyle = "rgba(230, 62, 22, 0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - outerRadius * 1.6, cy);
      ctx.lineTo(cx + outerRadius * 1.6, cy);
      ctx.moveTo(cx, cy - outerRadius * 1.6);
      ctx.lineTo(cx, cy + outerRadius * 1.6);
      ctx.stroke();

      /* Center vermilion beacon */
      ctx.fillStyle = "rgba(230, 62, 22, 0.9)";
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
    };

    const tickHero = (now) => {
      drawHeroFrame(now);
      if (heroVisible && !prefersReducedMotion) {
        heroRaf = window.requestAnimationFrame(tickHero);
      } else {
        heroRaf = 0;
      }
    };

    resizeHeroCanvas();
    drawHeroFrame(0);

    if (!prefersReducedMotion) {
      window.addEventListener(
        "pointermove",
        (event) => {
          pointerX = clamp(event.clientX / Math.max(1, window.innerWidth), 0, 1);
          pointerY = clamp(event.clientY / Math.max(1, window.innerHeight), 0, 1);
        },
        { passive: true }
      );

      if ("IntersectionObserver" in window) {
        const heroObs = new IntersectionObserver(
          (entries) => {
            heroVisible = entries[0].isIntersecting;
            if (heroVisible && !heroRaf) {
              heroRaf = window.requestAnimationFrame(tickHero);
            }
          },
          { threshold: 0.01 }
        );
        heroObs.observe(heroSection);
      }

      heroRaf = window.requestAnimationFrame(tickHero);
    }

    window.addEventListener("resize", () => {
      resizeHeroCanvas();
      drawHeroFrame(performance.now());
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     4. Botanical Afternoon Leaf-Shadow Canvas (#leafCanvas) for Sunlit Act II
     ------------------------------------------------------------------------ */
  const leafCanvas = document.getElementById("leafCanvas");
  const manifestoSticky = document.getElementById("manifestoSticky");
  const manifestoStage = document.getElementById("manifestoStage");
  const posterBentoBand = document.getElementById("posterBentoBand");
  const siteHeader = document.getElementById("siteHeader");
  const sideRail = document.getElementById("sideRail");
  const railProgress = document.getElementById("railProgress");

  let sunlitAlpha = 0;
  let leafVisible = false;
  let leafRaf = 0;

  if (leafCanvas && manifestoSticky) {
    const lctx = leafCanvas.getContext("2d");
    let lw = 0;
    let lh = 0;
    let ldpr = 1;

    const resizeLeafCanvas = () => {
      ldpr = Math.min(window.devicePixelRatio || 1, 1.5);
      lw = manifestoSticky.clientWidth;
      lh = manifestoSticky.clientHeight;
      leafCanvas.width = Math.floor(lw * ldpr);
      leafCanvas.height = Math.floor(lh * ldpr);
    };

    const drawFrond = (originX, originY, baseAngle, length, sway, count) => {
      lctx.save();
      lctx.translate(originX, originY);
      lctx.rotate(baseAngle + sway);

      /* Central stem */
      lctx.strokeStyle = "rgba(92, 74, 54, 0.14)";
      lctx.lineWidth = 6;
      lctx.beginPath();
      lctx.moveTo(0, 0);
      lctx.quadraticCurveTo(length * 0.45, length * 0.08, length, length * 0.28);
      lctx.stroke();

      /* Leaflets */
      lctx.fillStyle = "rgba(87, 72, 54, 0.12)";
      for (let i = 1; i <= count; i++) {
        const t = i / (count + 1);
        const sx = length * t;
        const sy = length * 0.28 * t * t;
        const leafLen = Math.sin(t * Math.PI) * (length * 0.34);

        [-1, 1].forEach((side) => {
          lctx.save();
          lctx.translate(sx, sy);
          lctx.rotate(side * 0.65 + sway * 0.35);
          lctx.beginPath();
          lctx.ellipse(leafLen * 0.5, 0, leafLen * 0.5, leafLen * 0.12, 0, 0, Math.PI * 2);
          lctx.fill();
          lctx.restore();
        });
      }

      lctx.restore();
    };

    const drawLeaves = (time) => {
      if (!lctx || lw === 0 || lh === 0) return;
      lctx.setTransform(ldpr, 0, 0, ldpr, 0, 0);
      lctx.clearRect(0, 0, lw, lh);

      if ("filter" in lctx) {
        lctx.filter = "blur(14px)";
      }

      const swayA = prefersReducedMotion ? 0 : Math.sin(time * 0.00075) * 0.045;
      const swayB = prefersReducedMotion ? 0 : Math.cos(time * 0.00062) * 0.038;
      const span = Math.max(lw, lh) * 0.58;

      drawFrond(lw * 1.06, -lh * 0.04, 2.38, span, swayA, 11);
      drawFrond(lw * 0.94, -lh * 0.12, 2.08, span * 0.88, swayB, 10);
      drawFrond(lw * 1.12, lh * 0.22, 2.75, span * 0.78, -swayA * 0.8, 9);

      if ("filter" in lctx) {
        lctx.filter = "none";
      }
    };

    const tickLeaves = (now) => {
      if (sunlitAlpha > 0.03) {
        drawLeaves(now);
      }
      if (leafVisible && !prefersReducedMotion) {
        leafRaf = window.requestAnimationFrame(tickLeaves);
      } else {
        leafRaf = 0;
      }
    };

    resizeLeafCanvas();
    drawLeaves(0);

    if (!prefersReducedMotion && "IntersectionObserver" in window) {
      const leafObs = new IntersectionObserver(
        (entries) => {
          leafVisible = entries[0].isIntersecting;
          if (leafVisible && !leafRaf) {
            leafRaf = window.requestAnimationFrame(tickLeaves);
          }
        },
        { threshold: 0.01 }
      );
      leafObs.observe(manifestoSticky);
    }

    window.addEventListener("resize", () => {
      resizeLeafCanvas();
      drawLeaves(performance.now());
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     5. Tagline Word Splitting & Unified rAF Scroll Controller
     ------------------------------------------------------------------------ */
  const taglineEl = document.getElementById("taglineReveal");
  let wordNodes = [];

  if (taglineEl) {
    const rawText = taglineEl.dataset.tagline || "";
    const words = rawText.split(/\s+/).filter(Boolean);
    taglineEl.innerHTML = words
      .map((word) => `<span class="reveal-word">${word}</span>`)
      .join(" ");
    wordNodes = Array.from(taglineEl.querySelectorAll(".reveal-word"));

    if (prefersReducedMotion) {
      wordNodes.forEach((node) => node.classList.add("is-lit"));
    }
  }

  let scrollTicking = false;

  const updateOnScroll = () => {
    scrollTicking = false;
    const vh = window.innerHeight || 900;
    const vw = window.innerWidth || 1280;

    /* Global reading progress for right vertical rail */
    if (railProgress) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const globalProgress = clamp(window.scrollY / maxScroll, 0, 1);
      railProgress.style.transform = `scaleY(${globalProgress.toFixed(4)})`;
    }

    /* Sunlit Act II inversion & word-by-word tagline reveal */
    if (manifestoStage && manifestoSticky && posterBentoBand) {
      const stageRect = manifestoStage.getBoundingClientRect();
      const bentoRect = posterBentoBand.getBoundingClientRect();

      sunlitAlpha =
        vw > 900
          ? clamp((vh * 0.45 - stageRect.top) / (vh * 0.55), 0, 1)
          : clamp((vh * 0.78 - stageRect.top) / (vh * 0.36), 0, 1);
      manifestoSticky.style.setProperty("--sunlit-opacity", sunlitAlpha.toFixed(3));

      const isSunlit = sunlitAlpha >= 0.48;
      manifestoSticky.classList.toggle("is-sunlit", isSunlit);

      if (siteHeader) {
        const headerInSunlit = isSunlit && stageRect.top <= 72 && bentoRect.bottom >= 72;
        siteHeader.classList.toggle("is-light", headerInSunlit);
      }

      if (sideRail) {
        const railInSunlit = isSunlit && stageRect.top <= vh * 0.5 && bentoRect.bottom >= vh * 0.5;
        sideRail.classList.toggle("is-light", railInSunlit);
      }

      if (!prefersReducedMotion && wordNodes.length > 0 && taglineEl) {
        let wordProgress = 0;
        if (vw > 900) {
          const stickyTravel = Math.max(1, manifestoStage.offsetHeight - vh);
          const stageProgress = clamp(-stageRect.top / stickyTravel, 0, 1);
          wordProgress = clamp((stageProgress - 0.12) / 0.72, 0, 1);
        } else {
          const tagRect = taglineEl.getBoundingClientRect();
          wordProgress = clamp((vh * 0.9 - tagRect.top) / (vh * 0.52), 0, 1);
        }

        const litCount = Math.round(wordProgress * wordNodes.length);
        wordNodes.forEach((node, idx) => {
          node.classList.toggle("is-lit", idx < litCount);
        });
      }
    }
  };

  const requestScrollUpdate = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateOnScroll);
    }
  };

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });
  updateOnScroll();

  /* ------------------------------------------------------------------------
     6. Kinetic Vertical Pill Loop (Card 3)
     ------------------------------------------------------------------------ */
  const pillTrack = document.getElementById("pillTrack");
  if (pillTrack && !prefersReducedMotion) {
    let pillOffset = 0;
    let pillVisible = false;
    let pillRaf = 0;
    let lastTime = 0;

    const tickPills = (now) => {
      if (!lastTime) lastTime = now;
      const dt = Math.min(48, now - lastTime);
      lastTime = now;

      const halfHeight = pillTrack.scrollHeight / 2;
      if (halfHeight > 0) {
        pillOffset = (pillOffset + dt * 0.028) % halfHeight;
        pillTrack.style.transform = `translate3d(0, -${pillOffset.toFixed(2)}px, 0)`;
      }

      if (pillVisible) {
        pillRaf = window.requestAnimationFrame(tickPills);
      } else {
        pillRaf = 0;
        lastTime = 0;
      }
    };

    if ("IntersectionObserver" in window) {
      const pillObs = new IntersectionObserver(
        (entries) => {
          pillVisible = entries[0].isIntersecting;
          if (pillVisible && !pillRaf) {
            lastTime = 0;
            pillRaf = window.requestAnimationFrame(tickPills);
          }
        },
        { threshold: 0.01 }
      );
      pillObs.observe(pillTrack);
    }
  }

  /* ------------------------------------------------------------------------
     7. Active Navigation Section Tracking
     ------------------------------------------------------------------------ */
  const navLinks = document.querySelectorAll("[data-nav-section]");
  const trackedSections = Array.from(navLinks)
    .map((link) => document.getElementById(link.dataset.navSection))
    .filter(Boolean);

  if (trackedSections.length > 0 && "IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinks.forEach((link) => {
              const active = link.dataset.navSection === entry.target.id;
              if (active) {
                link.setAttribute("aria-current", "true");
              } else {
                link.removeAttribute("aria-current");
              }
            });
          }
        });
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0 }
    );

    trackedSections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     8. Section Scroll Reveals (Once via IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealSections = document.querySelectorAll(".reveal-section");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealSections.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );

    revealSections.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     9. Copy Email & Copy URL Buttons
     ------------------------------------------------------------------------ */
  function attachCopyHandler(buttonId, statusId, successText) {
    const btn = document.getElementById(buttonId);
    const statusEl = document.getElementById(statusId);
    if (!btn || !statusEl) return;

    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy || "";
      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(value);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (!copied) {
        const helper = document.createElement("textarea");
        helper.value = value;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        try {
          copied = document.execCommand("copy");
        } catch {
          copied = false;
        }
        document.body.removeChild(helper);
      }

      statusEl.textContent = copied ? successText : value;
    });
  }

  attachCopyHandler("copyEmailBtn", "copyEmailStatus", "policorreoadri@gmail.com copiado.");
  attachCopyHandler("copyUrlBtn", "copyUrlStatus", "Enlace sabalab.es copiado.");

  /* ------------------------------------------------------------------------
     10. Projects Catalog Filter, Search & Empty State
     ------------------------------------------------------------------------ */
  const appsGrid = document.getElementById("appsGrid");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const searchInput = document.getElementById("appSearch");

  let activeFilter = "all";
  let searchQuery = "";

  function renderProjectCard(item) {
    const tagsHtml = item.stack
      .map((tag) => `<span class="tag-chip caption-5 mono">${tag}</span>`)
      .join("");

    return `
      <article class="project-card">
        <div class="project-card-top">
          <div class="project-card-head">
            <div class="project-icon-box" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor">${item.icon}</svg>
            </div>
            <span class="caption-5 text-muted mono">${item.context}</span>
          </div>
          <div>
            <h3 class="heading-5">${item.name}</h3>
            <p class="caption-4 text-muted mono">${item.subtitle}</p>
          </div>
          <p class="body-6 text-secondary">${item.description}</p>
          <div class="project-tags">${tagsHtml}</div>
        </div>
        <hr class="dashline" />
        <div class="project-card-footer">
          <span class="caption-5 text-secondary">${item.categoryLabel}</span>
          <a
            href="${item.url}"
            target="_blank"
            rel="noopener noreferrer"
            class="app-link-inline button-sm"
            aria-label="${item.actionText}: ${item.name}"
          >
            <span>${item.actionText}</span>
            <svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
              <path d="M200,64V168a8,8,0,0,1-16,0V83.31L69.66,197.66a8,8,0,0,1-11.32-11.32L172.69,72H88a8,8,0,0,1,0-16H192A8,8,0,0,1,200,64Z"/>
            </svg>
          </a>
        </div>
      </article>
    `;
  }

  function renderProjects() {
    if (!appsGrid) return;
    const normalized = searchQuery.trim().toLowerCase();

    const filtered = PROJECTS.filter((item) => {
      const matchesCat = activeFilter === "all" || item.category === activeFilter;
      const haystack = `${item.name} ${item.description} ${item.stack.join(" ")} ${item.context}`.toLowerCase();
      const matchesSearch = !normalized || haystack.includes(normalized);
      return matchesCat && matchesSearch;
    });

    if (filtered.length === 0) {
      appsGrid.innerHTML = `
        <div class="empty-state">
          <h3 class="heading-5">Sin resultados para esa búsqueda</h3>
          <p class="body-6 text-secondary">
            Prueba con otra tecnología o vuelve a mostrar los siete proyectos desplegados y abiertos.
          </p>
          <button type="button" class="btn btn-secondary button-sm" id="resetFiltersBtn">
            Mostrar todos los proyectos
          </button>
        </div>
      `;
      const resetBtn = document.getElementById("resetFiltersBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          activeFilter = "all";
          searchQuery = "";
          if (searchInput) searchInput.value = "";
          filterButtons.forEach((btn) =>
            btn.setAttribute("aria-pressed", String(btn.dataset.filter === "all"))
          );
          renderProjects();
        });
      }
      return;
    }

    appsGrid.innerHTML = filtered.map(renderProjectCard).join("");
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter || "all";
      filterButtons.forEach((item) => item.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      renderProjects();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      searchQuery = event.target.value;
      renderProjects();
    });
  }

  renderProjects();

  /* ------------------------------------------------------------------------
     11. Accessible FAQ Accordions
     ------------------------------------------------------------------------ */
  const faqTriggers = document.querySelectorAll(".faq-trigger");
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;

      trigger.setAttribute("aria-expanded", String(!expanded));
      if (panel) {
        panel.hidden = expanded;
      }
    });
  });

  /* ------------------------------------------------------------------------
     12. Client-Side Form Validation
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    const nameInput = document.getElementById("contactName");
    const emailInput = document.getElementById("contactEmail");
    const messageInput = document.getElementById("contactMessage");
    const nameError = document.getElementById("nameError");
    const emailError = document.getElementById("emailError");
    const messageError = document.getElementById("messageError");
    const feedback = document.getElementById("formFeedback");

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function setFieldError(input, errorEl, message) {
      if (!input || !errorEl) return;
      errorEl.textContent = message;
      input.setAttribute("aria-invalid", message ? "true" : "false");
    }

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      let isValid = true;

      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const messageVal = messageInput.value.trim();

      if (nameVal.length < 2) {
        setFieldError(nameInput, nameError, "Escribe tu nombre para saber quién contacta.");
        isValid = false;
      } else {
        setFieldError(nameInput, nameError, "");
      }

      if (!emailPattern.test(emailVal)) {
        setFieldError(emailInput, emailError, "Introduce una dirección de correo válida.");
        isValid = false;
      } else {
        setFieldError(emailInput, emailError, "");
      }

      if (messageVal.length < 10) {
        setFieldError(messageInput, messageError, "Añade al menos diez caracteres con el motivo del mensaje.");
        isValid = false;
      } else {
        setFieldError(messageInput, messageError, "");
      }

      if (!isValid) {
        feedback.hidden = false;
        feedback.className = "form-feedback body-6 is-error";
        feedback.textContent = "Revisa los campos marcados antes de continuar.";
        return;
      }

      const subject = encodeURIComponent(`Contacto desde sabalab.es de ${nameVal}`);
      const body = encodeURIComponent(`Nombre: ${nameVal}\nCorreo: ${emailVal}\n\n${messageVal}`);
      const mailtoUrl = `mailto:policorreoadri@gmail.com?subject=${subject}&body=${body}`;

      feedback.hidden = false;
      feedback.className = "form-feedback body-6 is-success";
      feedback.innerHTML = `Mensaje listo para ${nameVal}. <a href="${mailtoUrl}" style="text-decoration: underline;">Abrir en tu cliente de correo</a> o conectar por <a href="https://www.linkedin.com/in/adrian-sabater-perales" target="_blank" rel="noopener noreferrer" style="text-decoration: underline;">LinkedIn</a>.`;
      window.location.href = mailtoUrl;
    });
  }
})();
