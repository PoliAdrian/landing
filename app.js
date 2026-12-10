/* ==========================================================================
   sabalab.es — Zero-Lag Frutiger Aero Interactions
   ========================================================================== */

(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  const APPS = [
    {
      name: "Calado",
      domain: "calado.sabalab.es",
      url: "https://calado.sabalab.es",
      category: "hackathon",
      summary: "Marketplace para eventos en Junction 2026.",
      icon: '<path d="M216,128a88,88,0,1,1-88-88A88.1,88.1,0,0,1,216,128Zm-88-72a72,72,0,1,0,72,72A72.08,72.08,0,0,0,128,56Zm34.72,41.28a8,8,0,0,0-10.22-1l-46.79,31.19a8,8,0,0,0-3,3l-31.19,46.79a8,8,0,0,0,11.1,11.1l46.79-31.19a8,8,0,0,0,3-3l31.19-46.79A8,8,0,0,0,162.72,97.28Z"/>',
    },
    {
      name: "Finetune Kit",
      domain: "github.com/PoliAdrian",
      url: "https://github.com/PoliAdrian/finetune-kit",
      category: "ia",
      summary: "Modelos Gemma en GGUF local sobre CPU.",
      icon: '<path d="M152,96H104a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V104A8,8,0,0,0,152,96Zm-8,48H112V112h32Zm88-40a8,8,0,0,0-8-8H216V56a16,16,0,0,0-16-16H160V32a8,8,0,0,0-16,0v8H112V32a8,8,0,0,0-16,0v8H56A16,16,0,0,0,40,56V96H32a8,8,0,0,0,0,16h8v32H32a8,8,0,0,0,0,16h8v40a16,16,0,0,0,16,16H96v8a8,8,0,0,0,16,0v-8h32v8a8,8,0,0,0,16,0v-8h40a16,16,0,0,0,16-16V160h8a8,8,0,0,0,0-16h-8V112h8A8,8,0,0,0,232,104Zm-32,96H56V56H200Z"/>',
    },
    {
      name: "Talent Match",
      domain: "talentmatch.sabalab.es",
      url: "https://talentmatch.sabalab.es",
      category: "hackathon",
      summary: "Matching explicable para CDTM y NTT DATA.",
      icon: '<path d="M117.25,157.92a60,60,0,1,0-66.5,0A95.83,95.83,0,0,0,3.53,195.63a8,8,0,1,0,13.4,8.74,80,80,0,0,1,134.14,0,8,8,0,0,0,13.4-8.74A95.83,95.83,0,0,0,117.25,157.92ZM40,108a44,44,0,1,1,44,44A44.05,44.05,0,0,1,40,108Zm210.14,98.7a8,8,0,0,1-11.07-2.33A79.83,79.83,0,0,0,172,168a8,8,0,0,1,0-16,44,44,0,1,0-16.34-84.87,8,8,0,1,1-5.94-14.85,60,60,0,0,1,55.53,105.64,95.83,95.83,0,0,1,47.22,37.71A8,8,0,0,1,250.14,206.7Z"/>',
    },
    {
      name: "Pitline",
      domain: "pitline.sabalab.es",
      url: "https://pitline.sabalab.es",
      category: "producto",
      summary: "Gestión de talleres con avisos Telegram.",
      icon: '<path d="M226.76,69a8,8,0,0,0-12.84-2.88l-40.3,37.19-17.23-3.7-3.7-17.23,37.19-40.3A8,8,0,0,0,187,29.24,72,72,0,0,0,88,96,72.34,72.34,0,0,0,94,124.94L33.79,177c-.15.13-.29.26-.43.39a32,32,0,0,0,45.26,45.26c.13-.14.26-.28.39-.43L131.06,162A72,72,0,0,0,226.76,69ZM160,152a56.14,56.14,0,0,1-27.07-7,8,8,0,0,0-9.92,1.77L67.11,211.51a16,16,0,0,1-22.62-22.62L109.18,133a8,8,0,0,0,1.77-9.93,56,56,0,0,1,58.36-82.31l-31.2,33.81a8,8,0,0,0-1.94,7.1L141.83,108a8,8,0,0,0,6.14,6.14l26.35,5.66a8,8,0,0,0,7.1-1.94l33.81-31.2A56.06,56.06,0,0,1,160,152Z"/>',
    },
    {
      name: "Sherpas",
      domain: "sherpas.sabalab.es",
      url: "https://sherpas.sabalab.es",
      category: "hackathon",
      summary: "Línea de vida financiera y alertas Telegram.",
      icon: '<path d="M238.94,196l-86.4-149.7a16,16,0,0,0-27.71,0L95.5,97.07,84.42,77.87a16,16,0,0,0-27.71,0L17.06,146.54,17,146.63a16,16,0,0,0,13.86,24H225.14a16,16,0,0,0,13.8-24ZM138.68,54.28,166.7,102.8H110.67ZM30.86,154.63,70.56,85.87,86.17,112.9l-24,41.73Zm49.84,0,20.73-35.83h74.51l20.73,35.83Z"/>',
    },
    {
      name: "ValenBisi",
      domain: "valenbisi.sabalab.es",
      url: "https://valenbisi.sabalab.es",
      category: "ia",
      summary: "Predicción de bicicletas con FastAPI y Prophet.",
      icon: '<path d="M208,120a48,48,0,0,0-13.27,1.89L173.44,72H200a8,8,0,0,0,0-16H160a8,8,0,0,0-7.35,11.15L162.89,91H96.52L87.35,69.54A8,8,0,0,0,80,64H48a8,8,0,0,0,0,16H74.66l11.2,26.14L61.27,121.89A48,48,0,1,0,96,168a47.61,47.61,0,0,0-1.69-12.57L125.63,112h44.5l10.22,23.86A48,48,0,1,0,208,120ZM48,200a32,32,0,1,1,32-32A32,32,0,0,1,48,200Zm160,0a32,32,0,1,1,32-32A32,32,0,0,1,208,200Z"/>',
    },
    {
      name: "Mercat Conect",
      domain: "mercatconect.sabalab.es",
      url: "https://mercatconect.sabalab.es",
      category: "producto",
      summary: "Excedentes en mercados de València.",
      icon: '<path d="M232,96a7.89,7.89,0,0,0-.3-2.2L217.35,43.6A16.07,16.07,0,0,0,202,32H54A16.07,16.07,0,0,0,38.65,43.6L24.31,93.8A7.89,7.89,0,0,0,24,96h0v16a40,40,0,0,0,16,32v64a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V144a40,40,0,0,0,16-32V96ZM54,48H202l11.42,40H42.61Zm50,56h48v8a24,24,0,0,1-48,0Zm-16,0v8a24,24,0,0,1-48,0v-8ZM200,208H56V151.2a40.57,40.57,0,0,0,8,.8,40,40,0,0,0,32-16,40,40,0,0,0,64,0,40,40,0,0,0,32,16,40.57,40.57,0,0,0,8-.8Zm16-96a24,24,0,0,1-48,0v-8h48Z"/>',
    },
  ];

  /* 1. Mobile Menu Toggle */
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

  /* 2. Pointer-Only 3D Tilt on Hero Crystal Card (Zero idle rAF loop) */
  const aeroCard = document.getElementById("aeroCard");
  if (aeroCard && finePointer && !prefersReducedMotion) {
    let tiltRaf = 0;
    let nextX = 0;
    let nextY = 0;
    let glareX = 30;
    let glareY = 20;

    aeroCard.addEventListener("pointermove", (event) => {
      const rect = aeroCard.getBoundingClientRect();
      const px = (event.clientX - rect.left) / Math.max(1, rect.width);
      const py = (event.clientY - rect.top) / Math.max(1, rect.height);
      nextX = (0.5 - py) * 10;
      nextY = (px - 0.5) * 10;
      glareX = Math.round(px * 100);
      glareY = Math.round(py * 100);

      if (!tiltRaf) {
        tiltRaf = window.requestAnimationFrame(() => {
          tiltRaf = 0;
          aeroCard.style.transform = `rotateX(${nextX.toFixed(2)}deg) rotateY(${nextY.toFixed(2)}deg)`;
          aeroCard.style.setProperty("--glare-x", `${glareX}%`);
          aeroCard.style.setProperty("--glare-y", `${glareY}%`);
        });
      }
    });

    aeroCard.addEventListener("pointerleave", () => {
      aeroCard.style.transform = "rotateX(0deg) rotateY(0deg)";
      aeroCard.style.setProperty("--glare-x", "30%");
      aeroCard.style.setProperty("--glare-y", "20%");
    });
  }

  /* 3. Active Navigation Tracking */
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
              if (link.dataset.navSection === entry.target.id) {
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

  /* 4. One-Shot Section Reveals */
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
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
    );
    revealSections.forEach((el) => revealObserver.observe(el));
  }

  /* 5. Compact App Dock Rendering & Category Filter */
  const appsGrid = document.getElementById("appsGrid");
  const filterButtons = document.querySelectorAll(".filter-btn");
  let activeFilter = "all";

  function renderDock() {
    if (!appsGrid) return;
    const filtered = APPS.filter(
      (app) => activeFilter === "all" || app.category === activeFilter
    );

    appsGrid.innerHTML = filtered
      .map(
        (app) => `
      <a
        href="${app.url}"
        target="_blank"
        rel="noopener noreferrer"
        class="app-tile"
        aria-label="Abrir ${app.name}"
      >
        <div class="app-tile-head">
          <div class="app-tile-brand">
            <span class="tile-orb" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor">${app.icon}</svg>
            </span>
            <span class="title-3">${app.name}</span>
          </div>
          <svg class="tile-arrow" width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
            <path d="M200,64V168a8,8,0,0,1-16,0V83.31L69.66,197.66a8,8,0,0,1-11.32-11.32L172.69,72H88a8,8,0,0,1,0-16H192A8,8,0,0,1,200,64Z"/>
          </svg>
        </div>
        <p class="caption-2 text-ocean-muted">${app.summary}</p>
        <span class="caption-5 text-muted mono">${app.domain}</span>
      </a>
    `
      )
      .join("");
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter || "all";
      filterButtons.forEach((item) => item.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      renderDock();
    });
  });

  renderDock();

  /* 6. Copy Email Button */
  const copyBtn = document.getElementById("copyEmailBtn");
  const copyStatus = document.getElementById("copyEmailStatus");
  if (copyBtn && copyStatus) {
    copyBtn.addEventListener("click", async () => {
      const value = copyBtn.dataset.copy || "";
      let ok = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(value);
          ok = true;
        } catch {
          ok = false;
        }
      }

      if (!ok) {
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
          ok = document.execCommand("copy");
        } catch {
          ok = false;
        }
        document.body.removeChild(ta);
      }

      copyStatus.textContent = ok ? "policorreoadri@gmail.com copiado." : value;
    });
  }
})();
