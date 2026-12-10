/* ==========================================================================
   sabalab.es — Interactive Logic (landing-page-design skill)
   ========================================================================== */

(() => {
  const APPS = [
    {
      id: "pitline",
      name: "Pitline",
      subdomain: "pitline.sabalab.es",
      url: "https://pitline.sabalab.es",
      category: "producto",
      categoryLabel: "Producto y gestión",
      description:
        "Gestión integral para talleres mecánicos con recepción rápida de vehículos, avisos automáticos por Telegram con n8n, aprobación de presupuestos en un clic y asistente en Python.",
      stack: ["FastAPI", "Uvicorn", "n8n", "Telegram"],
      stackShort: "FastAPI + Uvicorn",
      deploy: "Coolify Docker",
      context: "Producto propio",
      note: "Pipeline completo de estados de reparación con notificaciones automáticas.",
      icon: '<path d="M226.76,69a8,8,0,0,0-12.84-2.88l-40.3,37.19-17.23-3.7-3.7-17.23,37.19-40.3A8,8,0,0,0,187,29.24,72,72,0,0,0,88,96,72.34,72.34,0,0,0,94,124.94L33.79,177c-.15.13-.29.26-.43.39a32,32,0,0,0,45.26,45.26c.13-.14.26-.28.39-.43L131.06,162A72,72,0,0,0,226.76,69ZM160,152a56.14,56.14,0,0,1-27.07-7,8,8,0,0,0-9.92,1.77L67.11,211.51a16,16,0,0,1-22.62-22.62L109.18,133a8,8,0,0,0,1.77-9.93,56,56,0,0,1,58.36-82.31l-31.2,33.81a8,8,0,0,0-1.94,7.1L141.83,108a8,8,0,0,0,6.14,6.14l26.35,5.66a8,8,0,0,0,7.1-1.94l33.81-31.2A56.06,56.06,0,0,1,160,152Z"/>',
    },
    {
      id: "talentmatch",
      name: "CTDM Talent Match",
      subdomain: "talentmatch.sabalab.es",
      url: "https://talentmatch.sabalab.es",
      category: "hackathon",
      categoryLabel: "Hackathons",
      description:
        "Plataforma de emparejamiento de talento desarrollada en el reto de CDTM Valencia junto a NTT DATA para conectar perfiles técnicos con oportunidades afines.",
      stack: ["Python", "Docker", "64 MB RAM"],
      stackShort: "Docker + Traefik",
      deploy: "Compose 64 MB",
      context: "CDTM Valencia × NTT DATA",
      note: "Contenedor optimizado conectado directamente a la red de Traefik.",
      icon: '<path d="M117.25,157.92a60,60,0,1,0-66.5,0A95.83,95.83,0,0,0,3.53,195.63a8,8,0,1,0,13.4,8.74,80,80,0,0,1,134.14,0,8,8,0,0,0,13.4-8.74A95.83,95.83,0,0,0,117.25,157.92ZM40,108a44,44,0,1,1,44,44A44.05,44.05,0,0,1,40,108Zm210.14,98.7a8,8,0,0,1-11.07-2.33A79.83,79.83,0,0,0,172,168a8,8,0,0,1,0-16,44,44,0,1,0-16.34-84.87,8,8,0,1,1-5.94-14.85,60,60,0,0,1,55.53,105.64,95.83,95.83,0,0,1,47.22,37.71A8,8,0,0,1,250.14,206.7Z"/>',
    },
    {
      id: "sherpas",
      name: "Sherpas",
      subdomain: "sherpas.sabalab.es",
      url: "https://sherpas.sabalab.es",
      category: "hackathon",
      categoryLabel: "Hackathons",
      description:
        "Expedición financiera interactiva con línea de vida real y avisos por Telegram, creada para el reto Sherpa Basecamp en el Hackathon UPV 2026.",
      stack: ["Python 3.12", "Alpine", "Telegram"],
      stackShort: "Python 3.12 Alpine",
      deploy: "Coolify 128 MB",
      context: "Hackathon UPV 2026",
      note: "Sin dependencias externas pesadas, desplegado en contenedor ligero de 128 MB.",
      icon: '<path d="M238.94,196l-86.4-149.7a16,16,0,0,0-27.71,0L95.5,97.07,84.42,77.87a16,16,0,0,0-27.71,0L17.06,146.54,17,146.63a16,16,0,0,0,13.86,24H225.14a16,16,0,0,0,13.8-24ZM138.68,54.28,166.7,102.8H110.67ZM30.86,154.63,70.56,85.87,86.17,112.9l-24,41.73Zm49.84,0,20.73-35.83h74.51l20.73,35.83Z"/>',
    },
    {
      id: "calado",
      name: "Calado",
      subdomain: "calado.sabalab.es",
      url: "https://calado.sabalab.es",
      category: "ia",
      categoryLabel: "IA y datos",
      description:
        "Mercado de financiación para eventos construido sobre el grafo de conocimiento de Cala para conectar startups con inversores adecuados en Slush verificando cada fuente.",
      stack: ["Expo Web", "Gemini", "Cala Graph"],
      stackShort: "Expo Web Static",
      deploy: "Coolify 64 MB",
      context: "Junction 2026",
      note: "Incluye modo demostración navegable directamente desde cualquier dispositivo.",
      icon: '<path d="M216,128a88,88,0,1,1-88-88A88.1,88.1,0,0,1,216,128Zm-88-72a72,72,0,1,0,72,72A72.08,72.08,0,0,0,128,56Zm34.72,41.28a8,8,0,0,0-10.22-1l-46.79,31.19a8,8,0,0,0-3,3l-31.19,46.79a8,8,0,0,0,11.1,11.1l46.79-31.19a8,8,0,0,0,3-3l31.19-46.79A8,8,0,0,0,162.72,97.28Z"/>',
    },
    {
      id: "mercatconect",
      name: "Mercat Conect",
      subdomain: "mercatconect.sabalab.es",
      url: "https://mercatconect.sabalab.es",
      category: "producto",
      categoryLabel: "Producto y gestión",
      description:
        "Plataforma enfocada en reducir el desperdicio alimentario en los mercados municipales de València, desplegada con base de datos PostgreSQL, API y datos de prueba.",
      stack: ["PostgreSQL 16", "API", "Web", "Mailpit"],
      stackShort: "Postgres + API + Web",
      deploy: "Stack 4 servicios",
      context: "Mercados de València",
      note: "Arquitectura completa con cuatro contenedores aislados y semilla demo cargada.",
      icon: '<path d="M232,96a7.89,7.89,0,0,0-.3-2.2L217.35,43.6A16.07,16.07,0,0,0,202,32H54A16.07,16.07,0,0,0,38.65,43.6L24.31,93.8A7.89,7.89,0,0,0,24,96h0v16a40,40,0,0,0,16,32v64a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V144a40,40,0,0,0,16-32V96ZM54,48H202l11.42,40H42.61Zm50,56h48v8a24,24,0,0,1-48,0Zm-16,0v8a24,24,0,0,1-48,0v-8ZM200,208H56V151.2a40.57,40.57,0,0,0,8,.8,40,40,0,0,0,32-16,40,40,0,0,0,64,0,40,40,0,0,0,32,16,40.57,40.57,0,0,0,8-.8Zm16-96a24,24,0,0,1-48,0v-8h48Z"/>',
    },
    {
      id: "valenbisi",
      name: "ValenBisi",
      subdomain: "valenbisi.sabalab.es",
      url: "https://valenbisi.sabalab.es",
      category: "ia",
      categoryLabel: "IA y datos",
      description:
        "Mapa interactivo y predicción de disponibilidad de bicicletas en estaciones de ValenBisi combinando un backend FastAPI con modelos Prophet y frontend React.",
      stack: ["FastAPI", "Prophet", "React", "Nginx"],
      stackShort: "FastAPI + Prophet",
      deploy: "Compose 512 MB + 64 MB",
      context: "Datos urbanos València",
      note: "Modelos entrenados montados desde el volumen persistente de almacenamiento.",
      icon: '<path d="M208,120a48,48,0,0,0-13.27,1.89L173.44,72H200a8,8,0,0,0,0-16H160a8,8,0,0,0-7.35,11.15L162.89,91H96.52L87.35,69.54A8,8,0,0,0,80,64H48a8,8,0,0,0,0,16H74.66l11.2,26.14L61.27,121.89A48,48,0,1,0,96,168a47.61,47.61,0,0,0-1.69-12.57L125.63,112h44.5l10.22,23.86A48,48,0,1,0,208,120ZM48,200a32,32,0,1,1,32-32A32,32,0,0,1,48,200Zm160,0a32,32,0,1,1,32-32A32,32,0,0,1,208,200Z"/>',
    },
  ];

  /* ------------------------------------------------------------------------
     1. Mobile Menu Toggle & Focus Management (B7)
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
      const currentlyOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuState(!currentlyOpen);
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
     2. Active Nav Item Tracking via IntersectionObserver (B9)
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
     3. Hero Interactive Server Node Switcher
     ------------------------------------------------------------------------ */
  const nodeTabs = document.querySelectorAll(".node-tab");
  const previewSubdomain = document.getElementById("previewSubdomain");
  const previewTitle = document.getElementById("previewTitle");
  const previewDescription = document.getElementById("previewDescription");
  const previewStack = document.getElementById("previewStack");
  const previewDeploy = document.getElementById("previewDeploy");
  const previewContext = document.getElementById("previewContext");
  const previewNote = document.getElementById("previewNote");
  const previewLink = document.getElementById("previewLink");

  nodeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const app = APPS.find((item) => item.id === tab.dataset.node);
      if (!app) return;

      nodeTabs.forEach((item) => item.setAttribute("aria-selected", "false"));
      tab.setAttribute("aria-selected", "true");

      if (previewSubdomain) previewSubdomain.textContent = app.subdomain;
      if (previewTitle) previewTitle.textContent = app.name;
      if (previewDescription) previewDescription.textContent = app.description;
      if (previewStack) previewStack.textContent = app.stackShort;
      if (previewDeploy) previewDeploy.textContent = app.deploy;
      if (previewContext) previewContext.textContent = app.context;
      if (previewNote) previewNote.textContent = app.note;
      if (previewLink) previewLink.href = app.url;
    });
  });

  /* ------------------------------------------------------------------------
     4. Applications Catalog Filter, Search, Skeleton & Empty State (B9)
     ------------------------------------------------------------------------ */
  const appsGrid = document.getElementById("appsGrid");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const searchInput = document.getElementById("appSearch");

  let activeFilter = "all";
  let searchQuery = "";

  function renderAppCard(app) {
    const tagsHtml = app.stack
      .map((tag) => `<span class="tag caption-5 mono">${tag}</span>`)
      .join("");

    return `
      <article class="app-card">
        <div class="app-card-top">
          <div class="app-card-head">
            <div class="app-icon-box" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor">${app.icon}</svg>
            </div>
            <span class="caption-5 text-muted mono">${app.context}</span>
          </div>
          <div>
            <h3 class="heading-5">${app.name}</h3>
            <p class="caption-4 text-muted mono">${app.subdomain}</p>
          </div>
          <p class="body-6 text-secondary">${app.description}</p>
          <div class="app-tags">${tagsHtml}</div>
        </div>
        <div class="app-card-footer">
          <span class="caption-5 text-secondary">${app.categoryLabel}</span>
          <a
            href="${app.url}"
            target="_blank"
            rel="noopener noreferrer"
            class="app-link-inline button-sm"
            aria-label="Abrir ${app.name} en una pestaña nueva"
          >
            <span>Abrir aplicación</span>
            <svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
              <path d="M200,64V168a8,8,0,0,1-16,0V83.31L69.66,197.66a8,8,0,0,1-11.32-11.32L172.69,72H88a8,8,0,0,1,0-16H192A8,8,0,0,1,200,64Z"/>
            </svg>
          </a>
        </div>
      </article>
    `;
  }

  function renderApps() {
    if (!appsGrid) return;
    const normalized = searchQuery.trim().toLowerCase();

    const filtered = APPS.filter((app) => {
      const matchesCategory = activeFilter === "all" || app.category === activeFilter;
      const haystack = `${app.name} ${app.description} ${app.stack.join(" ")} ${app.context}`.toLowerCase();
      const matchesSearch = !normalized || haystack.includes(normalized);
      return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
      appsGrid.innerHTML = `
        <div class="empty-state">
          <h3 class="heading-5">No hay aplicaciones con ese filtro</h3>
          <p class="body-6 text-secondary">
            Prueba con otra palabra clave o vuelve a mostrar las seis aplicaciones activas en sabalab.es.
          </p>
          <button type="button" class="btn btn-secondary button-sm" id="resetFiltersBtn">
            Mostrar todas las aplicaciones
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
          renderApps();
        });
      }
      return;
    }

    appsGrid.innerHTML = filtered.map(renderAppCard).join("");
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter || "all";
      filterButtons.forEach((item) => item.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      renderApps();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      searchQuery = event.target.value;
      renderApps();
    });
  }

  renderApps();

  /* ------------------------------------------------------------------------
     5. Section Scroll Reveals via IntersectionObserver (B7, once)
     ------------------------------------------------------------------------ */
  const revealSections = document.querySelectorAll(".reveal-section");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 }
    );

    revealSections.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     6. Mandatory Tagline Word-by-Word Scroll Reveal (B11)
        Uses a single rAF-throttled scroll handler; immediate under reduced motion.
     ------------------------------------------------------------------------ */
  const taglineEl = document.getElementById("taglineReveal");
  if (taglineEl) {
    const rawText = taglineEl.dataset.tagline || "";
    const words = rawText.split(/\s+/).filter(Boolean);
    taglineEl.innerHTML = words
      .map((word) => `<span class="reveal-word">${word}</span>`)
      .join(" ");

    const wordNodes = Array.from(taglineEl.querySelectorAll(".reveal-word"));

    if (prefersReducedMotion) {
      wordNodes.forEach((node) => node.classList.add("is-lit"));
    } else {
      let ticking = false;

      const updateTaglineWords = () => {
        ticking = false;
        const rect = taglineEl.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const startY = vh * 0.88;
        const endY = vh * 0.28;
        const progress = Math.min(1, Math.max(0, (startY - rect.top) / (startY - endY)));
        const litCount = Math.round(progress * wordNodes.length);

        wordNodes.forEach((node, index) => {
          if (index < litCount) {
            node.classList.add("is-lit");
          } else {
            node.classList.remove("is-lit");
          }
        });
      };

      const onScroll = () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateTaglineWords);
        }
      };

      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      updateTaglineWords();
    }
  }

  /* ------------------------------------------------------------------------
     7. Accessible FAQ Accordions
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
     8. Client-side Form Validation (B8 + B9 + B10, never window.alert)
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
