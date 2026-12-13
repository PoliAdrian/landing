(() => {
  'use strict';

  const PROFILE_CV = {
    name: 'Adrián Sabater Perales',
    location: 'València, España',
    coordinates: '39.48 N, 0.34 W',
    degree: 'Grado en Inteligencia Artificial (GIAR) · ETSINF, Universitat Politècnica de València (2026/27)',
    links: {
      linkedin: 'https://www.linkedin.com/in/adrian-sabater-perales',
      github: 'https://github.com/PoliAdrian',
      email: 'policorreoadri@gmail.com',
      site: 'https://sabalab.es'
    },
    highlights: [
      { period: '2026 / 27', entity: 'edu.upv.giar', title: 'Grado en Inteligencia Artificial (GIAR)', detail: 'ETSINF, Universitat Politècnica de València' },
      { period: '2026', entity: 'award.valenciahack', title: '1º Premio · ValènciaHack', detail: 'Reto Ciudadanía · equipo Myazo' },
      { period: 'NOV 2026', entity: 'event.junction', title: 'Junction 2026 · Espoo, Finlandia', detail: 'Calado · Grafo de Cala y Gemini' },
      { period: '2026', entity: 'hack.cdtm_ntt', title: 'CDTM Valencia × NTT DATA', detail: 'Talent Match · Matching sobre 190.000 perfiles' },
      { period: '2026', entity: 'hack.upv_sherpas', title: 'Hackathon UPV · Reto Sherpas', detail: 'Python 3 estándar y 160 tests' },
      { period: 'OPEN SOURCE', entity: 'oss.finetune_kit', title: 'Finetune Kit', detail: 'Gemma 270M a 4B en GGUF con salida JSON local' },
      { period: 'LAB', entity: 'infra.sabaserver', title: 'sabaserver (HPE ML30 Gen9)', detail: 'Debian 13 · 8 GB ECC · Coolify · ~35 W solar ready' }
    ]
  };

  async function copyTextSafe(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Fallback below
      }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function initAgent() {
    let monolith = null;
    let llmsCache = '';
    let manifestCache = null;

    const modeButtons = Array.from(document.querySelectorAll('[data-mode-btn]'));
    const modeBadge = document.getElementById('heroModeBadge');
    const webmcpStatus = document.getElementById('webmcpRuntimeStatus');
    const copyLlmsBtn = document.getElementById('copyLlmsBtn');
    const copyLlmsStatus = document.getElementById('copyLlmsStatus');
    const toggleLlmsBtn = document.getElementById('toggleLlmsBtn');
    const llmsPreview = document.getElementById('llmsPreview');
    const inspectorOut = document.getElementById('agentInspectorOut');
    const toolButtons = Array.from(document.querySelectorAll('[data-run-tool]'));

    // Command palette DOM
    const cmdkBackdrop = document.getElementById('cmdkBackdrop');
    const cmdkInput = document.getElementById('cmdkInput');
    const cmdkList = document.getElementById('cmdkList');
    const cmdkTrace = document.getElementById('cmdkTrace');
    const cmdkClose = document.getElementById('cmdkClose');
    const openTriggers = Array.from(document.querySelectorAll('[data-open-cmdk]'));

    let lastFocused = null;
    let selectedIdx = 0;

    function pulseMonolith() {
      if (monolith && typeof monolith.triggerPulse === 'function') {
        monolith.triggerPulse();
      }
    }

    function applyViewMode(mode, silent = false) {
      const normalized = mode === 'agent' ? 'agent' : 'human';
      document.documentElement.dataset.mode = normalized;
      try {
        sessionStorage.setItem('sabalab_mode', normalized);
      } catch (_) {}

      for (const btn of modeButtons) {
        const active = btn.dataset.modeBtn === normalized;
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.classList.toggle('is-active', active);
      }

      if (modeBadge) {
        modeBadge.textContent =
          normalized === 'agent'
            ? 'MODO AGENTE · MALLA SEMÁNTICA ACTIVA'
            : 'MODO HUMANO · ESCULTURA GLACIAL';
      }

      if (monolith && typeof monolith.setAgentMode === 'function') {
        monolith.setAgentMode(normalized === 'agent');
      }

      if (!silent) {
        writeInspector('set_view_mode', { mode: normalized });
      }
      return { mode: normalized, surface: normalized === 'agent' ? 'obsidian_wireframe' : 'glacial_mineral' };
    }

    async function ensureLlmsText() {
      if (llmsCache) return llmsCache;
      try {
        const res = await fetch('/llms.txt', { cache: 'no-cache' });
        if (res.ok) {
          llmsCache = await res.text();
          if (llmsPreview) llmsPreview.textContent = llmsCache;
        }
      } catch (_) {}
      return llmsCache || '# Adrián Sabater Perales · sabalab.es';
    }

    async function ensureManifest() {
      if (manifestCache) return manifestCache;
      try {
        const res = await fetch('/agent.json', { cache: 'no-cache' });
        if (res.ok) manifestCache = await res.json();
      } catch (_) {}
      return manifestCache;
    }

    function writeInspector(toolName, payload) {
      if (!inspectorOut) return;
      const stamped = {
        tool: toolName,
        timestamp: new Date().toISOString(),
        result: payload
      };
      inspectorOut.textContent = JSON.stringify(stamped, null, 2);
    }

    const toolImplementations = {
      async set_view_mode(args = {}) {
        const mode = args.mode === 'agent' ? 'agent' : 'human';
        const out = applyViewMode(mode, true);
        writeInspector('set_view_mode', out);
        return out;
      },

      async filter_projects(args = {}) {
        const category = ['all', 'hackathon', 'ia', 'producto'].includes(args.category)
          ? args.category
          : 'all';
        const app = window.SabalabApp;
        const result = app ? app.filterByCategory(category, { scroll: true }) : { category, count: 0, ids: [] };
        pulseMonolith();
        writeInspector('filter_projects', result);
        return result;
      },

      async inspect_project(args = {}) {
        const id = String(args.id || '').trim().toLowerCase();
        const app = window.SabalabApp;
        const project = app ? app.inspectProjectById(id) : null;
        pulseMonolith();
        const out = project || { error: `Proyecto no encontrado: ${id}` };
        writeInspector('inspect_project', out);
        return out;
      },

      async focus_section(args = {}) {
        const section = ['inicio', 'cv', 'proyectos'].includes(args.section) ? args.section : 'inicio';
        const target = document.getElementById(section);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          window.SabalabApp?.flashSection(target);
        }
        pulseMonolith();
        const out = { section, focused: Boolean(target) };
        writeInspector('focus_section', out);
        return out;
      },

      async get_profile_cv() {
        const cvSection = document.getElementById('cv');
        if (cvSection) window.SabalabApp?.flashSection(cvSection);
        pulseMonolith();
        writeInspector('get_profile_cv', PROFILE_CV);
        return PROFILE_CV;
      },

      async copy_llm_context() {
        const txt = await ensureLlmsText();
        const ok = await copyTextSafe(txt);
        if (copyLlmsStatus) {
          copyLlmsStatus.textContent = ok
            ? 'Contexto /llms.txt copiado al portapapeles.'
            : 'No se pudo copiar automáticamente; abre /llms.txt.';
        }
        pulseMonolith();
        const out = { copied: ok, source: '/llms.txt', characters: txt.length };
        writeInspector('copy_llm_context', out);
        return out;
      }
    };

    const toolSpecs = [
      {
        name: 'set_view_mode',
        description: 'Alterna entre Modo Humano glacial y Modo Agente wireframe semántico.',
        inputSchema: {
          type: 'object',
          properties: { mode: { type: 'string', enum: ['human', 'agent'] } },
          required: ['mode']
        }
      },
      {
        name: 'filter_projects',
        description: 'Filtra las fichas del portfolio por categoría y enfoca #proyectos.',
        inputSchema: {
          type: 'object',
          properties: { category: { type: 'string', enum: ['all', 'hackathon', 'ia', 'producto'] } },
          required: ['category']
        }
      },
      {
        name: 'inspect_project',
        description: 'Navega a un proyecto concreto, abre su ficha JSON y devuelve sus datos.',
        inputSchema: {
          type: 'object',
          properties: { id: { type: 'string' } },
          required: ['id']
        }
      },
      {
        name: 'focus_section',
        description: 'Desplaza y resalta una sección (#inicio, #cv o #proyectos).',
        inputSchema: {
          type: 'object',
          properties: { section: { type: 'string', enum: ['inicio', 'cv', 'proyectos'] } },
          required: ['section']
        }
      },
      {
        name: 'get_profile_cv',
        description: 'Devuelve el perfil técnico y CV estructurado en JSON.',
        inputSchema: { type: 'object', properties: {} }
      },
      {
        name: 'copy_llm_context',
        description: 'Copia al portapapeles el archivo Markdown /llms.txt.',
        inputSchema: { type: 'object', properties: {} }
      }
    ];

    async function invokeTool(name, args = {}) {
      const t0 = performance.now();
      const fn = toolImplementations[name];
      if (!fn) {
        return { error: `Tool desconocida: ${name}` };
      }
      const res = await fn(args);
      const ms = Math.max(0.1, performance.now() - t0).toFixed(1);
      if (cmdkTrace) {
        cmdkTrace.textContent = `✓ ${name}(${JSON.stringify(args)}) · ${ms} ms`;
      }
      return res;
    }

    // Native WebMCP registration when supported by browser runtime
    let nativeWebMcpCount = 0;
    if (typeof navigator !== 'undefined' && navigator.modelContext && typeof navigator.modelContext.registerTool === 'function') {
      for (const spec of toolSpecs) {
        try {
          navigator.modelContext.registerTool({
            name: spec.name,
            description: spec.description,
            inputSchema: spec.inputSchema,
            async execute(input) {
              return await invokeTool(spec.name, input || {});
            }
          });
          nativeWebMcpCount += 1;
        } catch (_) {}
      }
    }

    if (webmcpStatus) {
      webmcpStatus.textContent =
        nativeWebMcpCount > 0
          ? `WEBMCP NATIVO · ${nativeWebMcpCount} TOOLS REGISTRADAS`
          : 'WEBMCP CLIENTE · 6 TOOLS LISTAS (window.sabalabAgent)';
    }

    // Command catalog for Cmd+K
    function buildCommands() {
      const dynamicProjects = (window.SabalabApp?.getProjects?.() || []).map((p) => ({
        id: `proj_${p.id}`,
        label: `Inspeccionar ${p.title}`,
        meta: `${p.tag} · ${p.year}`,
        tool: 'inspect_project',
        args: { id: p.id },
        keywords: `${p.id} ${p.title} ${p.tag} ${p.category} ${p.stack || ''} abrir ver proyecto`
      }));

      return [
        {
          id: 'mode_toggle',
          label:
            document.documentElement.dataset.mode === 'agent'
              ? 'Volver a Modo Humano (escultura glacial)'
              : 'Activar Modo Agente (wireframe + WebMCP + /llms.txt)',
          meta: 'set_view_mode',
          action: () => invokeTool('set_view_mode', {
            mode: document.documentElement.dataset.mode === 'agent' ? 'human' : 'agent'
          }),
          keywords: 'modo agente humano wireframe mutar webmcp esquema'
        },
        {
          id: 'filter_ia',
          label: 'Filtrar proyectos de Inteligencia Artificial',
          meta: 'filter_projects · ia',
          action: () => invokeTool('filter_projects', { category: 'ia' }),
          keywords: 'ia ai modelos gguf gemma prediccion talent finetune valenbisi'
        },
        {
          id: 'filter_hack',
          label: 'Filtrar proyectos de Hackathons',
          meta: 'filter_projects · hackathon',
          action: () => invokeTool('filter_projects', { category: 'hackathon' }),
          keywords: 'hackathon junction finlandia espoo calado sherpas premio'
        },
        {
          id: 'filter_prod',
          label: 'Filtrar aplicaciones de Producto',
          meta: 'filter_projects · producto',
          action: () => invokeTool('filter_projects', { category: 'producto' }),
          keywords: 'producto mercat pitline produccion app'
        },
        {
          id: 'filter_all',
          label: 'Mostrar todos los especímenes (01..07)',
          meta: 'filter_projects · all',
          action: () => invokeTool('filter_projects', { category: 'all' }),
          keywords: 'todos reset limpiar proyectos apps'
        },
        {
          id: 'focus_cv',
          label: 'Ir al Currículum y sabaserver',
          meta: 'focus_section · cv',
          action: () => invokeTool('focus_section', { section: 'cv' }),
          keywords: 'cv curriculum trayectoria upv giar sabaserver estudios experiencia'
        },
        {
          id: 'copy_llms',
          label: 'Copiar contexto /llms.txt para agentes',
          meta: 'copy_llm_context',
          action: () => invokeTool('copy_llm_context', {}),
          keywords: 'llms txt markdown copiar contexto prompt agente'
        },
        {
          id: 'copy_mail',
          label: 'Copiar correo (policorreoadri@gmail.com)',
          meta: 'contacto',
          action: () => {
            window.SabalabApp?.copyEmail?.();
            if (cmdkTrace) cmdkTrace.textContent = '✓ correo copiado al portapapeles';
          },
          keywords: 'correo email mail contactar'
        },
        ...dynamicProjects.map((item) => ({
          ...item,
          action: () => invokeTool(item.tool, item.args)
        }))
      ];
    }

    function resolveNaturalQuery(q) {
      const s = q.trim().toLowerCase();
      if (!s) return null;
      if (s.includes('humano') || s.includes('glacial')) {
        return { label: `Ejecutar: Modo Humano`, meta: 'intent · set_view_mode', run: () => invokeTool('set_view_mode', { mode: 'human' }) };
      }
      if (s.includes('agente') || s.includes('wireframe') || s.includes('schema')) {
        return { label: `Ejecutar: Modo Agente + Inspector`, meta: 'intent · set_view_mode', run: () => invokeTool('set_view_mode', { mode: 'agent' }) };
      }
      return null;
    }

    let currentMatches = [];

    function scoreCommand(cmd, q) {
      const label = cmd.label.toLowerCase();
      const meta = cmd.meta.toLowerCase();
      const kw = cmd.keywords.toLowerCase();
      const words = `${label} ${meta} ${kw}`.split(/[^a-z0-9áéíóúüñ]+/).filter(Boolean);
      if (words.includes(q)) return 100 + (label.includes(q) ? 10 : 0);
      if (words.some((w) => w.startsWith(q))) return 60;
      if (label.includes(q) || meta.includes(q) || kw.includes(q)) return 20;
      return 0;
    }

    function renderCmdkList(query = '') {
      if (!cmdkList) return;
      const commands = buildCommands();
      const q = query.trim().toLowerCase();

      currentMatches = q
        ? commands
            .map((c) => ({ c, score: scoreCommand(c, q) }))
            .filter((x) => x.score > 0)
            .sort((a, b) => b.score - a.score)
            .map((x) => x.c)
        : commands;

      if (currentMatches.length === 0) {
        const intent = resolveNaturalQuery(q);
        if (intent) {
          currentMatches = [
            {
              id: 'intent_match',
              label: intent.label,
              meta: intent.meta,
              action: intent.run
            }
          ];
        }
      }

      if (currentMatches.length === 0) {
        cmdkList.innerHTML =
          '<li class="cmdk-empty">Sin coincidencia exacta. Prueba con «agente», «ia», «calado» o «llms».</li>';
        selectedIdx = -1;
        return;
      }

      if (selectedIdx >= currentMatches.length || selectedIdx < 0) selectedIdx = 0;

      cmdkList.innerHTML = currentMatches
        .map(
          (item, i) => `
          <li>
            <button type="button" class="cmdk-item${i === selectedIdx ? ' is-selected' : ''}" data-cmd-idx="${i}">
              <span class="cmdk-item-label">${item.label}</span>
              <span class="cmdk-item-meta">${item.meta}</span>
            </button>
          </li>`
        )
        .join('');
    }

    async function runSelectedCommand(idx) {
      const cmd = currentMatches[idx];
      if (!cmd) return;
      await cmd.action();
      closeCmdk();
    }

    function openCmdk() {
      if (!cmdkBackdrop) return;
      lastFocused = document.activeElement;
      selectedIdx = 0;
      if (cmdkInput) cmdkInput.value = '';
      renderCmdkList('');
      cmdkBackdrop.hidden = false;
      requestAnimationFrame(() => {
        cmdkBackdrop.classList.add('is-open');
        cmdkInput?.focus();
      });
    }

    function closeCmdk() {
      if (!cmdkBackdrop || cmdkBackdrop.hidden) return;
      cmdkBackdrop.classList.remove('is-open');
      cmdkBackdrop.hidden = true;
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    for (const btn of modeButtons) {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.modeBtn === 'agent' ? 'agent' : 'human';
        invokeTool('set_view_mode', { mode: nextMode });
        if (nextMode === 'agent') {
          ensureLlmsText();
          ensureManifest();
        }
      });
    }

    for (const btn of openTriggers) {
      btn.addEventListener('click', openCmdk);
    }

    if (cmdkClose) {
      cmdkClose.addEventListener('click', closeCmdk);
    }

    if (cmdkBackdrop) {
      cmdkBackdrop.addEventListener('click', (ev) => {
        if (ev.target === cmdkBackdrop) closeCmdk();
      });
    }

    if (cmdkInput) {
      cmdkInput.addEventListener('input', () => {
        selectedIdx = 0;
        renderCmdkList(cmdkInput.value);
      });
    }

    if (cmdkList) {
      cmdkList.addEventListener('click', (ev) => {
        const btn = ev.target.closest('[data-cmd-idx]');
        if (!btn) return;
        runSelectedCommand(Number(btn.dataset.cmdIdx));
      });
    }

    document.addEventListener('keydown', (ev) => {
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
        ev.preventDefault();
        if (cmdkBackdrop?.hidden) openCmdk();
        else closeCmdk();
        return;
      }

      if (!cmdkBackdrop || cmdkBackdrop.hidden) return;

      if (ev.key === 'Escape') {
        ev.preventDefault();
        closeCmdk();
      } else if (ev.key === 'ArrowDown' && currentMatches.length > 0) {
        ev.preventDefault();
        selectedIdx = (selectedIdx + 1) % currentMatches.length;
        renderCmdkList(cmdkInput?.value || '');
      } else if (ev.key === 'ArrowUp' && currentMatches.length > 0) {
        ev.preventDefault();
        selectedIdx = (selectedIdx - 1 + currentMatches.length) % currentMatches.length;
        renderCmdkList(cmdkInput?.value || '');
      } else if (ev.key === 'Enter' && currentMatches.length > 0 && selectedIdx >= 0) {
        ev.preventDefault();
        runSelectedCommand(selectedIdx);
      }
    });

    if (copyLlmsBtn) {
      copyLlmsBtn.addEventListener('click', () => invokeTool('copy_llm_context', {}));
    }

    if (toggleLlmsBtn && llmsPreview) {
      toggleLlmsBtn.addEventListener('click', async () => {
        const nextHidden = !llmsPreview.hidden;
        if (!nextHidden) await ensureLlmsText();
        llmsPreview.hidden = nextHidden;
        toggleLlmsBtn.setAttribute('aria-expanded', String(!nextHidden));
        toggleLlmsBtn.textContent = nextHidden ? 'Previsualizar /llms.txt' : 'Ocultar /llms.txt';
      });
    }

    for (const btn of toolButtons) {
      btn.addEventListener('click', async () => {
        const toolName = btn.dataset.runTool;
        let args = {};
        if (btn.dataset.toolArgs) {
          try {
            args = JSON.parse(btn.dataset.toolArgs);
          } catch (_) {}
        }
        await invokeTool(toolName, args);
      });
    }

    // Restore session mode or keep clean default "human"
    let savedMode = 'human';
    try {
      const s = sessionStorage.getItem('sabalab_mode');
      if (s === 'agent' || s === 'human') savedMode = s;
    } catch (_) {}
    applyViewMode(savedMode, true);
    if (savedMode === 'agent') {
      ensureLlmsText();
      ensureManifest();
    }

    window.SabalabAgentRuntime = {
      attachMonolith(instance) {
        monolith = instance;
        if (monolith && document.documentElement.dataset.mode === 'agent') {
          monolith.setAgentMode(true);
        }
      }
    };

    window.sabalabAgent = {
      listTools: () => toolSpecs.slice(),
      invoke: (name, args) => invokeTool(name, args),
      getLlmsText: ensureLlmsText,
      getManifest: ensureManifest
    };
  }

  window.SabalabAgentCore = { init: initAgent };
})();
