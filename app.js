(() => {
  'use strict';

  const EMAIL_ADDR = 'policorreoadri@gmail.com';
  let allProjects = [];
  let allCategories = [];
  let activeCategory = 'all';

  function escapeHtml(str) {
    return String(str ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }

  function buildPlateHtml(p) {
    const label = escapeHtml(p.plateLabel || p.id || 'sabalab.es');
    const monogram = escapeHtml(p.monogram || p.title?.slice(0, 2).toUpperCase() || 'AS');
    const stack = escapeHtml(p.stack || '');
    return `
      <div class="specimen-plate">
        <svg class="plate-grid-svg" viewBox="0 0 480 270" preserveAspectRatio="none" aria-hidden="true">
          <line x1="120" y1="0" x2="120" y2="270" stroke="currentColor" stroke-width="1" />
          <line x1="240" y1="0" x2="240" y2="270" stroke="currentColor" stroke-width="1" />
          <line x1="360" y1="0" x2="360" y2="270" stroke="currentColor" stroke-width="1" />
          <line x1="0" y1="90" x2="480" y2="90" stroke="currentColor" stroke-width="1" />
          <line x1="0" y1="180" x2="480" y2="180" stroke="currentColor" stroke-width="1" />
        </svg>
        <div class="plate-head">
          <span>${label}</span>
          <span>SPECIMEN</span>
        </div>
        <div class="plate-monogram">${monogram}</div>
        <div class="plate-foot">${stack || 'sabalab.es'}</div>
      </div>`;
  }

  function renderProjects(category = 'all') {
    const listEl = document.getElementById('specimenList');
    const counterEl = document.getElementById('specimenCount');
    if (!listEl) return;

    activeCategory = category;
    const filtered =
      category === 'all'
        ? allProjects
        : allProjects.filter((p) => p.category === category);

    if (counterEl) {
      const shown = String(filtered.length).padStart(2, '0');
      const total = String(allProjects.length).padStart(2, '0');
      counterEl.textContent = `${shown} / ${total} ESPECÍMENES`;
    }

    document.querySelectorAll('#filterBar [data-filter]').forEach((btn) => {
      const active = btn.dataset.filter === category;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    if (!filtered.length) {
      listEl.innerHTML =
        '<div class="subpage-card"><p class="mono micro-label muted">SIN RESULTADOS</p><p>No hay proyectos visibles en esta categoría.</p></div>';
      return;
    }

    listEl.innerHTML = filtered
      .map((p, idx) => {
        const num = String(idx + 1).padStart(2, '0');
        const hasImg = Boolean(p.image && p.image.trim());
        const mediaInner = hasImg
          ? `<img src="${escapeHtml(p.image)}" alt="Captura de ${escapeHtml(p.title)}" width="1200" height="675" loading="lazy" decoding="async" data-fallback-plate="true" />`
          : buildPlateHtml(p);

        const primaryAction = p.url
          ? `<a href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Abrir app ↗</a>`
          : '';
        const repoAction = p.repo
          ? `<a href="${escapeHtml(p.repo)}" target="_blank" rel="noopener noreferrer" class="btn ${p.url ? 'btn-secondary' : 'btn-primary'} btn-sm">Código ↗</a>`
          : '';

        const schemaPayload = escapeHtml(
          JSON.stringify(
            {
              id: p.id,
              title: p.title,
              category: p.category,
              year: p.year,
              stack: p.stack || '',
              url: p.url || null,
              repo: p.repo || null
            },
            null,
            2
          )
        );

        return `
          <article class="specimen-card" data-project-id="${escapeHtml(p.id)}">
            <div class="specimen-main">
              <div class="specimen-media">
                <div class="specimen-frame" data-plate-host="${escapeHtml(p.id)}">
                  ${mediaInner}
                </div>
              </div>

              <div class="specimen-body">
                <div>
                  <div class="specimen-top">
                    <span class="mono micro-label specimen-index">SPECIMEN ${num}</span>
                    <span class="mono micro-label muted">${escapeHtml(p.tag)} · ${escapeHtml(p.year)}</span>
                  </div>
                  <h3 class="specimen-title">${escapeHtml(p.title)}</h3>
                  <p class="specimen-summary">${escapeHtml(p.summary)}</p>
                  ${p.stack ? `<p class="specimen-stack">${escapeHtml(p.stack)}</p>` : ''}
                </div>

                <div class="specimen-actions">
                  ${primaryAction}
                  ${repoAction}
                </div>
              </div>
            </div>

            <div class="specimen-schema">
              <div class="specimen-schema-bar">
                <span class="mono micro-label muted">node_id: ${escapeHtml(p.id)} · category: ${escapeHtml(p.category)} · verified: true</span>
                <button type="button" class="btn btn-ghost btn-sm" data-toggle-json="${escapeHtml(p.id)}" aria-expanded="false">
                  Ver JSON
                </button>
              </div>
              <pre class="code-box specimen-json-pre" data-json-for="${escapeHtml(p.id)}" hidden>${schemaPayload}</pre>
            </div>
          </article>`;
      })
      .join('');

    // Wire image onerror -> seamless typographic plate fallback
    listEl.querySelectorAll('img[data-fallback-plate]').forEach((img) => {
      img.addEventListener(
        'error',
        () => {
          const host = img.closest('[data-plate-host]');
          const pid = host?.dataset.plateHost;
          const proj = allProjects.find((item) => item.id === pid);
          if (host && proj) {
            host.innerHTML = buildPlateHtml(proj);
          }
        },
        { once: true }
      );
    });
  }

  function flashSection(el) {
    if (!el) return;
    el.classList.add('is-pulsed');
    window.setTimeout(() => el.classList.remove('is-pulsed'), 900);
  }

  async function copyEmail() {
    const btn = document.getElementById('copyEmailBtn');
    const status = document.getElementById('copyEmailStatus');
    let ok = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(EMAIL_ADDR);
        ok = true;
      } catch (_) {}
    }
    if (!ok) {
      const ta = document.createElement('textarea');
      ta.value = EMAIL_ADDR;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand('copy');
      } catch (_) {
        ok = false;
      }
      document.body.removeChild(ta);
    }
    if (btn) btn.textContent = ok ? 'Correo copiado' : 'Copiar correo';
    if (status) {
      status.textContent = ok
        ? `Correo copiado: ${EMAIL_ADDR}`
        : `Correo directo: ${EMAIL_ADDR}`;
    }
    window.setTimeout(() => {
      if (btn) btn.textContent = 'Copiar correo';
    }, 2600);
  }

  function setupNavScrollSpy() {
    const sections = ['inicio', 'cv', 'proyectos']
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const navLinks = Array.from(document.querySelectorAll('.hud-link[data-nav]'));
    if (!sections.length || !navLinks.length || !('IntersectionObserver' in window)) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            for (const link of navLinks) {
              link.classList.toggle('is-active', link.dataset.nav === id);
            }
          }
        }
      },
      { rootMargin: '-38% 0px -48% 0px', threshold: 0.01 }
    );

    for (const sec of sections) io.observe(sec);
  }

  async function loadCatalog() {
    const listEl = document.getElementById('specimenList');
    try {
      const res = await fetch('/projects.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      allCategories = Array.isArray(data.categories) ? data.categories : [];
      allProjects = (Array.isArray(data.projects) ? data.projects : [])
        .filter((p) => p && !p.hidden)
        .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      renderProjects(activeCategory);
    } catch (err) {
      if (listEl) {
        listEl.innerHTML =
          '<div class="subpage-card"><p class="mono micro-label muted">ERROR DE CARGA</p><p>No se pudo leer /projects.json en este momento.</p></div>';
      }
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const monolith = window.SabalabMonolith?.init?.() || null;

    // Lightweight passive scroll forwarder only for hero monolith parallax
    let scrollTicking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (scrollTicking || !monolith) return;
        scrollTicking = true;
        requestAnimationFrame(() => {
          scrollTicking = false;
          const p = Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight)));
          monolith.setScrollProgress(p);
        });
      },
      { passive: true }
    );

    window.SabalabApp = {
      filterByCategory(category, opts = {}) {
        const nextCat = ['all', 'hackathon', 'ia', 'producto'].includes(category) ? category : 'all';
        renderProjects(nextCat);
        const sec = document.getElementById('proyectos');
        if (opts.scroll && sec) {
          sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          flashSection(sec);
        }
        const matched = nextCat === 'all' ? allProjects : allProjects.filter((p) => p.category === nextCat);
        return { category: nextCat, count: matched.length, ids: matched.map((p) => p.id) };
      },
      inspectProjectById(id) {
        if (activeCategory !== 'all') renderProjects('all');
        const target = document.querySelector(`.specimen-card[data-project-id="${CSS.escape(id)}"]`);
        if (!target) return null;
        document.querySelectorAll('.specimen-card.is-inspected').forEach((c) => c.classList.remove('is-inspected'));
        target.classList.add('is-inspected');
        const pre = target.querySelector(`[data-json-for="${CSS.escape(id)}"]`);
        const btn = target.querySelector(`[data-toggle-json="${CSS.escape(id)}"]`);
        if (pre) pre.hidden = false;
        if (btn) {
          btn.setAttribute('aria-expanded', 'true');
          btn.textContent = 'Ocultar JSON';
        }
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return allProjects.find((p) => p.id === id) || null;
      },
      copyEmail,
      flashSection,
      getProjects: () => allProjects.slice(),
      getCategories: () => allCategories.slice()
    };

    document.getElementById('filterBar')?.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-filter]');
      if (!btn) return;
      renderProjects(btn.dataset.filter);
    });

    document.getElementById('specimenList')?.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-toggle-json]');
      if (!btn) return;
      const id = btn.dataset.toggleJson;
      const pre = document.querySelector(`[data-json-for="${CSS.escape(id)}"]`);
      if (!pre) return;
      const open = pre.hidden;
      pre.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Ocultar JSON' : 'Ver JSON';
    });

    document.getElementById('copyEmailBtn')?.addEventListener('click', copyEmail);

    setupNavScrollSpy();
    await loadCatalog();

    window.SabalabAgentCore?.init?.();
    window.SabalabAgentRuntime?.attachMonolith?.(monolith);
  });
})();
