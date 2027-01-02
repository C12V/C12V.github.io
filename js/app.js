(function () {
  "use strict";

  const THEME_KEY = "c12v-theme";
  const LANG_KEY = "c12v-lang";
  const catalog = window.PORTFOLIO_CATALOG;
  const visuals = window.PORTFOLIO_VISUALS;
  if (!catalog || !Array.isArray(catalog.projects)) {
    return;
  }

  const I18N = {
    pt: {
      htmlLang: "pt-BR",
      docTitle: "Carlos (C12V) — Arquivo de Engenharia",
      metaDesc: "Arquivo técnico de Carlos (C12V): sistemas em C++20, criptografia pós-quântica, perícia física de mídia, computação gráfica Vulkan e aplicações web offline-first.",
      skipLink: "Ir para o índice completo",
      navFeatured: "Seleção",
      navIndex: "Índice",
      contactBtn: "Contato / CV",
      cmdLabel: "Buscar",
      langToggleText: "EN",
      themeDark: "Escuro",
      themeLight: "Claro",
      headline: "Sistemas, algoritmos e ferramentas feitas para rodar localmente.",
      leadPre: "Repositório pessoal de Carlos (",
      leadPost: "). Motores em C\u2060+\u2060+20/Vulkan/AVX2 sem dependências externas, criptografia pós-quântica e análise estática em Python, e laboratórios web auditados para funcionar offline.",
      statTotal: "Projetos",
      statSota: "Pesquisa & SOTA",
      statLive: "Demos ao vivo",
      statApache: "Apache-2.0",
      wbKicker: "Bancada ao vivo",
      featuredHeading: "Trabalhos em Destaque",
      featuredMeta: "6 projetos canônicos · pranchas técnicas e métricas verificadas",
      catalogHeading: "Índice Completo",
      stackLabel: "Distribuição por stack (clique para filtrar)",
      stackClear: "Limpar stack",
      searchPlaceholder: "Filtrar por nome, stack, algoritmo ou tópico (atalho / ou Ctrl+K)",
      searchLabel: "Filtrar projetos",
      clearSearch: "Limpar",
      liveToggle: "Demo ao vivo",
      sortLabel: "Ordenar projetos",
      optSota: "Ordem editorial (SOTA)",
      optLive: "Demo ao vivo primeiro",
      optAz: "Ordem alfabética (A–Z)",
      colProject: "Projeto",
      colDesc: "Descrição",
      colStack: "Stack",
      colActions: "Ações",
      emptyText: "Nenhum projeto corresponde ao filtro atual.",
      resetBtn: "Mostrar principais",
      liveBadge: "Ao vivo",
      studyBadge: "Estudo",
      openApp: "Abrir app ↗",
      sourceCode: "Código ↗",
      details: "Detalhes",
      demoShort: "Demo ↗",
      repoShort: "Repo ↗",
      close: "Fechar",
      cspBadge: "CSP estrita / Offline",
      cspVercelBadge: "Vercel · CSP estrita",
      openVercel: "Abrir Demo na Vercel ↗",
      openPages: "Abrir GitHub Pages ↗",
      viewGithub: "Ver Código no GitHub ↗",
      countAll: "projetos",
      countOf: "de",
      studyLink: function (n) { return "Ver também " + n + " projetos de estudos & base →"; },
      contactKicker: "Perfil Técnico · Contato",
      contactSub: "Bacharel em Engenharia de Software · UNICEPLAC (2023–2026)",
      contactBio: "Foco em engenharia de sistemas sem dependências externas (C++20, Vulkan, AVX2), criptografia e análise estática em Python, backend Java/Spring e aplicações web offline-first com CSP estrita.",
      contactLinkedin: "LinkedIn (Mensagem Direta) ↗",
      printBtn: "Imprimir / Salvar Resumo PDF",
      pillars: ["C++20 / Vulkan / AVX2", "Python / Criptografia", "Java / Spring Boot", "Web Offline-First", "CSP Estrita"],
      footerCopy: "Carlos (C12V) — projetos sob Apache-2.0 e MIT.",
      footerTop: "Topo ↑",
      printSummaryHeading: "Resumo Técnico",
      printFeaturedHeading: "Projetos em Destaque",
      printStacksHeading: "Distribuição de Stack",
      printCountWord: "repositórios"
    },
    en: {
      htmlLang: "en",
      docTitle: "Carlos (C12V) — Engineering Archive",
      metaDesc: "Engineering archive by Carlos (C12V): C++20 systems, post-quantum cryptography, local media forensics, Vulkan graphics, and offline-first web applications.",
      skipLink: "Skip to full index",
      navFeatured: "Selected",
      navIndex: "Index",
      contactBtn: "Contact / CV",
      cmdLabel: "Search",
      langToggleText: "PT",
      themeDark: "Dark",
      themeLight: "Light",
      headline: "Systems, algorithms, and tools built to run locally.",
      leadPre: "Personal engineering archive by Carlos (",
      leadPost: "). Zero-dependency C\u2060+\u2060+20/Vulkan/AVX2 engines, post-quantum cryptography and static analysis in Python, and audited offline-first web laboratories.",
      statTotal: "Projects",
      statSota: "Research & SOTA",
      statLive: "Live Demos",
      statApache: "Apache-2.0",
      wbKicker: "Live Workbench",
      featuredHeading: "Selected Works",
      featuredMeta: "6 flagship projects · technical plates and verified metrics",
      catalogHeading: "Complete Index",
      stackLabel: "Stack breakdown (click to filter)",
      stackClear: "Clear stack",
      searchPlaceholder: "Filter by name, stack, algorithm, or topic (shortcut / or Ctrl+K)",
      searchLabel: "Filter projects",
      clearSearch: "Clear",
      liveToggle: "Live demo",
      sortLabel: "Sort projects",
      optSota: "Editorial order (SOTA)",
      optLive: "Live demos first",
      optAz: "Alphabetical (A–Z)",
      colProject: "Project",
      colDesc: "Description",
      colStack: "Stack",
      colActions: "Actions",
      emptyText: "No projects match the current filters.",
      resetBtn: "Show core projects",
      liveBadge: "Live",
      studyBadge: "Study",
      openApp: "Open app ↗",
      sourceCode: "Source ↗",
      details: "Details",
      demoShort: "Demo ↗",
      repoShort: "Repo ↗",
      close: "Close",
      cspBadge: "Strict CSP / Offline",
      cspVercelBadge: "Vercel · Strict CSP",
      openVercel: "Open Live Demo (Vercel) ↗",
      openPages: "Open GitHub Pages ↗",
      viewGithub: "View Source on GitHub ↗",
      countAll: "projects",
      countOf: "of",
      studyLink: function (n) { return "Also view " + n + " study & foundation projects →"; },
      contactKicker: "Technical Profile · Contact",
      contactSub: "B.Sc. in Software Engineering · UNICEPLAC (2023–2026)",
      contactBio: "Focused on zero-dependency systems engineering (C++20, Vulkan, AVX2), cryptography and static analysis in Python, Java/Spring backends, and offline-first web applications under strict CSP.",
      contactLinkedin: "LinkedIn (Direct Message) ↗",
      printBtn: "Print / Save PDF Summary",
      pillars: ["C++20 / Vulkan / AVX2", "Python / Cryptography", "Java / Spring Boot", "Offline-First Web", "Strict CSP"],
      footerCopy: "Carlos (C12V) — open-source under Apache-2.0 and MIT.",
      footerTop: "Top ↑",
      printSummaryHeading: "Technical Summary",
      printFeaturedHeading: "Selected Flagship Projects",
      printStacksHeading: "Stack Breakdown",
      printCountWord: "repositories"
    }
  };

  const state = {
    lang: "pt",
    query: "",
    category: "principais",
    stackFilter: "",
    liveOnly: false,
    apacheOnly: false,
    sortMode: "sota",
    kbdIndex: -1,
    filtered: []
  };

  let heroCtrl = null;
  let stackCtrl = null;
  const cardCanvases = [];

  const els = {
    metaDesc: document.getElementById("meta-desc"),
    skipLink: document.getElementById("skip-link"),
    navFeatured: document.getElementById("nav-featured"),
    navIndex: document.getElementById("nav-index"),
    contactOpen: document.getElementById("contact-open"),
    cmdOpen: document.getElementById("cmd-open"),
    cmdLabel: document.getElementById("cmd-label"),
    langToggle: document.getElementById("lang-toggle"),
    langLabel: document.getElementById("lang-label"),
    themeToggle: document.getElementById("theme-toggle"),
    themeLabel: document.getElementById("theme-label"),
    heroHeadline: document.getElementById("hero-headline"),
    heroLead: document.getElementById("hero-lead"),
    statBtnTotal: document.getElementById("stat-btn-total"),
    statBtnSota: document.getElementById("stat-btn-sota"),
    statBtnLive: document.getElementById("stat-btn-live"),
    statBtnApache: document.getElementById("stat-btn-apache"),
    statKTotal: document.getElementById("stat-k-total"),
    statKSota: document.getElementById("stat-k-sota"),
    statKLive: document.getElementById("stat-k-live"),
    statKApache: document.getElementById("stat-k-apache"),
    statTotal: document.getElementById("stat-total"),
    statSota: document.getElementById("stat-sota"),
    statLive: document.getElementById("stat-live"),
    statApache: document.getElementById("stat-apache"),
    wbKicker: document.getElementById("wb-kicker"),
    heroCanvas: document.getElementById("hero-canvas"),
    heroReadout: document.getElementById("hero-readout"),
    heroPrimary: document.getElementById("hero-link-primary"),
    heroSecondary: document.getElementById("hero-link-secondary"),
    featuredHeading: document.getElementById("featured-heading"),
    featuredMeta: document.getElementById("featured-meta"),
    featuredGrid: document.getElementById("featured-grid"),
    catalogHeading: document.getElementById("catalog-heading"),
    stackLabel: document.getElementById("stack-label"),
    stackCanvas: document.getElementById("stack-canvas"),
    stackLegend: document.getElementById("stack-legend"),
    stackClear: document.getElementById("stack-clear"),
    searchLabel: document.getElementById("search-label"),
    searchInput: document.getElementById("search-input"),
    clearSearch: document.getElementById("clear-search"),
    apacheOnlyToggle: document.getElementById("apache-only-toggle"),
    liveOnlyToggle: document.getElementById("live-only-toggle"),
    liveToggleLabel: document.getElementById("live-toggle-label"),
    sortLabel: document.getElementById("sort-label"),
    sortSelect: document.getElementById("sort-select"),
    optSota: document.getElementById("opt-sota"),
    optLive: document.getElementById("opt-live"),
    optAz: document.getElementById("opt-az"),
    colProject: document.getElementById("col-project"),
    colDesc: document.getElementById("col-desc"),
    colStack: document.getElementById("col-stack"),
    colActions: document.getElementById("col-actions"),
    categoryBar: document.getElementById("category-bar"),
    resultsCount: document.getElementById("results-count"),
    projectsGrid: document.getElementById("projects-grid"),
    studyLinkRow: document.getElementById("study-link-row"),
    studyLinkBtn: document.getElementById("study-link-btn"),
    emptyState: document.getElementById("empty-state"),
    emptyText: document.getElementById("empty-text"),
    resetFilters: document.getElementById("reset-filters"),
    modal: document.getElementById("project-modal"),
    modalClose: document.getElementById("modal-close"),
    modalKicker: document.getElementById("modal-kicker"),
    modalTitle: document.getElementById("modal-title"),
    modalSlug: document.getElementById("modal-slug"),
    modalBadges: document.getElementById("modal-badges"),
    modalMetric: document.getElementById("modal-metric"),
    modalDesc: document.getElementById("modal-desc"),
    modalTopics: document.getElementById("modal-topics"),
    modalLinks: document.getElementById("modal-links"),
    contactModal: document.getElementById("contact-modal"),
    contactClose: document.getElementById("contact-close"),
    contactKicker: document.getElementById("contact-kicker"),
    contactSub: document.getElementById("contact-sub"),
    contactBio: document.getElementById("contact-bio"),
    contactPillars: document.getElementById("contact-pillars"),
    contactLinkedin: document.getElementById("contact-linkedin"),
    printCvBtn: document.getElementById("print-cv-btn"),
    printCv: document.getElementById("print-cv"),
    footerCopy: document.getElementById("footer-copy"),
    footerTop: document.getElementById("footer-top")
  };

  function tr() {
    return I18N[state.lang] || I18N.pt;
  }

  function pTitle(project) {
    return (state.lang === "en" && project.titleEn) ? project.titleEn : project.title;
  }

  function pDesc(project) {
    return (state.lang === "en" && project.descriptionEn) ? project.descriptionEn : project.description;
  }

  function pMetric(project) {
    return (state.lang === "en" && project.metricEn) ? project.metricEn : (project.metric || "");
  }

  function catLabel(cat) {
    return (state.lang === "en" && cat.labelEn) ? cat.labelEn : cat.label;
  }

  function padIndex(n) {
    return n < 10 ? "0" + String(n) : String(n);
  }

  function normalizeText(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function getLicense(project) {
    return project.license || "MIT";
  }

  function getCategoryLabel(categoryId) {
    for (let i = 0; i < catalog.categories.length; i++) {
      if (catalog.categories[i].id === categoryId) {
        return catLabel(catalog.categories[i]);
      }
    }
    return categoryId;
  }

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_err) {
      return null;
    }
  }

  function writeStorage(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch (_err) {
      return;
    }
  }

  function readInitialLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("lang");
      if (q === "en" || q === "pt") return q;
    } catch (_err) {
      void 0;
    }
    const saved = readStorage(LANG_KEY);
    return saved === "en" ? "en" : "pt";
  }

  function repaintAllVisuals() {
    if (visuals) {
      for (let i = 0; i < cardCanvases.length; i++) {
        visuals.drawCardDiagram(cardCanvases[i].canvas, cardCanvases[i].slug);
      }
    }
    if (heroCtrl) heroCtrl.refresh();
    if (stackCtrl) stackCtrl.refresh();
  }

  function updateThemeLabel() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    els.themeToggle.setAttribute("aria-pressed", String(isDark));
    els.themeLabel.textContent = isDark ? tr().themeLight : tr().themeDark;
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    updateThemeLabel();
    repaintAllVisuals();
  }

  function initTheme() {
    const stored = readStorage(THEME_KEY);
    if (stored === "light" || stored === "dark") {
      applyTheme(stored);
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      applyTheme("dark");
    } else {
      applyTheme("light");
    }

    els.themeToggle.addEventListener("click", function () {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      writeStorage(THEME_KEY, next);
    });
  }

  function renderLead() {
    const t = tr();
    const codeEl = document.createElement("code");
    codeEl.textContent = "@C12V";
    els.heroLead.replaceChildren(
      document.createTextNode(t.leadPre),
      codeEl,
      document.createTextNode(t.leadPost)
    );
  }

  function renderStats() {
    const projects = catalog.projects;
    const sotaCount = projects.filter(function (p) { return p.category === "pesquisa-sota"; }).length;
    const liveCount = projects.filter(function (p) { return p.githubPages; }).length;
    const apacheCount = projects.filter(function (p) { return getLicense(p) === "Apache-2.0"; }).length;

    els.statTotal.textContent = String(projects.length);
    els.statSota.textContent = String(sotaCount);
    els.statLive.textContent = String(liveCount);
    els.statApache.textContent = String(apacheCount);
  }

  function renderContactContent() {
    const t = tr();
    els.contactKicker.textContent = t.contactKicker;
    els.contactSub.textContent = t.contactSub;
    els.contactBio.textContent = t.contactBio;
    els.contactClose.textContent = t.close;
    els.contactLinkedin.textContent = t.contactLinkedin;
    els.printCvBtn.textContent = t.printBtn;

    const chips = t.pillars.map(function (label) {
      const chip = document.createElement("span");
      chip.className = "topic-chip";
      chip.textContent = label;
      return chip;
    });
    els.contactPillars.replaceChildren.apply(els.contactPillars, chips);
  }

  function renderPrintCv() {
    const t = tr();
    const head = document.createElement("div");
    head.className = "print-cv-head";
    const h1 = document.createElement("h1");
    h1.textContent = "Carlos Moura (C12V)";
    const sub = document.createElement("p");
    sub.className = "print-cv-sub";
    sub.textContent = t.contactSub;
    const links = document.createElement("p");
    links.className = "print-cv-links";
    links.textContent = "github.com/C12V  |  linkedin.com/in/carlos-moura-75588b2b6  |  c12v.github.io";
    head.appendChild(h1);
    head.appendChild(sub);
    head.appendChild(links);

    const hSum = document.createElement("h2");
    hSum.textContent = t.printSummaryHeading;
    const pSum = document.createElement("p");
    pSum.textContent = t.contactBio;

    const hFeat = document.createElement("h2");
    hFeat.textContent = t.printFeaturedHeading;
    const ul = document.createElement("ul");
    catalog.projects.filter(function (p) { return p.featured; }).slice(0, 6).forEach(function (proj) {
      const li = document.createElement("li");
      const strong = document.createElement("strong");
      strong.textContent = pTitle(proj);
      const meta = document.createElement("span");
      meta.className = "print-cv-meta";
      const met = pMetric(proj);
      meta.textContent = " (" + proj.language + ", " + getLicense(proj) + (met ? " · " + met : "") + ") — ";
      const desc = document.createTextNode(pDesc(proj));
      li.appendChild(strong);
      li.appendChild(meta);
      li.appendChild(desc);
      ul.appendChild(li);
    });

    const hStacks = document.createElement("h2");
    hStacks.textContent = t.printStacksHeading;
    const counts = {};
    catalog.projects.forEach(function (p) {
      counts[p.language] = (counts[p.language] || 0) + 1;
    });
    const stackLine = document.createElement("p");
    stackLine.textContent = Object.keys(counts)
      .sort(function (a, b) { return counts[b] - counts[a]; })
      .map(function (k) { return k + ": " + counts[k]; })
      .join("  ·  ") + "  (" + catalog.projects.length + " " + t.printCountWord + ")";

    els.printCv.replaceChildren(head, hSum, pSum, hFeat, ul, hStacks, stackLine);
  }

  function applyLangTexts() {
    const t = tr();
    document.documentElement.lang = t.htmlLang;
    document.title = t.docTitle;
    if (els.metaDesc) els.metaDesc.setAttribute("content", t.metaDesc);
    els.skipLink.textContent = t.skipLink;
    els.navFeatured.textContent = t.navFeatured;
    els.navIndex.textContent = t.navIndex;
    els.contactOpen.textContent = t.contactBtn;
    els.cmdLabel.textContent = t.cmdLabel;
    els.langLabel.textContent = t.langToggleText;
    els.langToggle.setAttribute("aria-pressed", String(state.lang === "en"));
    updateThemeLabel();
    els.heroHeadline.textContent = t.headline;
    renderLead();
    els.statKTotal.textContent = t.statTotal;
    els.statKSota.textContent = t.statSota;
    els.statKLive.textContent = t.statLive;
    els.statKApache.textContent = t.statApache;
    els.wbKicker.textContent = t.wbKicker;
    els.featuredHeading.textContent = t.featuredHeading;
    els.featuredMeta.textContent = t.featuredMeta;
    els.catalogHeading.textContent = t.catalogHeading;
    els.stackLabel.textContent = t.stackLabel;
    els.stackClear.textContent = t.stackClear;
    els.searchLabel.textContent = t.searchLabel;
    els.searchInput.placeholder = t.searchPlaceholder;
    els.clearSearch.textContent = t.clearSearch;
    els.liveToggleLabel.textContent = t.liveToggle;
    els.sortLabel.textContent = t.sortLabel;
    els.optSota.textContent = t.optSota;
    els.optLive.textContent = t.optLive;
    els.optAz.textContent = t.optAz;
    els.colProject.textContent = t.colProject;
    els.colDesc.textContent = t.colDesc;
    els.colStack.textContent = t.colStack;
    els.colActions.textContent = t.colActions;
    els.emptyText.textContent = t.emptyText;
    els.resetFilters.textContent = t.resetBtn;
    els.modalClose.textContent = t.close;
    els.footerCopy.textContent = t.footerCopy;
    els.footerTop.textContent = t.footerTop;
    renderContactContent();
    renderPrintCv();
    if (heroCtrl) heroCtrl.setLang(state.lang);
  }

  function createExternalLink(href, label, isPrimary) {
    const a = document.createElement("a");
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = label;
    if (isPrimary) {
      a.className = "link-primary";
    }
    return a;
  }

  function createLicensePill(project) {
    const lic = getLicense(project);
    const pill = document.createElement("span");
    pill.className = lic === "Apache-2.0" ? "license-pill is-apache" : "license-pill";
    pill.textContent = lic;
    return pill;
  }

  function openDossier(project) {
    if (!els.modal || !project) return;
    const t = tr();
    els.modalKicker.textContent = getCategoryLabel(project.category) + " · " + project.language;
    els.modalTitle.textContent = pTitle(project);
    els.modalSlug.textContent = project.slug;

    const badges = [createLicensePill(project)];
    if (project.study) {
      const st = document.createElement("span");
      st.className = "license-pill study-pill";
      st.textContent = t.studyBadge;
      badges.push(st);
    }
    if (project.githubPages) {
      const live = document.createElement("span");
      live.className = "license-pill";
      live.textContent = t.liveBadge;
      badges.push(live);
    }
    if (project.vercelReady) {
      const vc = document.createElement("span");
      vc.className = "license-pill";
      vc.textContent = t.cspVercelBadge;
      badges.push(vc);
    } else if (project.githubPages) {
      const off = document.createElement("span");
      off.className = "license-pill";
      off.textContent = t.cspBadge;
      badges.push(off);
    }
    els.modalBadges.replaceChildren.apply(els.modalBadges, badges);

    const met = pMetric(project);
    if (met) {
      els.modalMetric.textContent = met;
      els.modalMetric.hidden = false;
    } else {
      els.modalMetric.hidden = true;
    }

    els.modalDesc.textContent = pDesc(project);

    const chips = (project.topics || []).map(function (topic) {
      const chip = document.createElement("span");
      chip.className = "topic-chip";
      chip.textContent = topic;
      return chip;
    });
    els.modalTopics.replaceChildren.apply(els.modalTopics, chips);

    const links = [];
    if (project.vercelUrl) {
      links.push(createExternalLink(project.vercelUrl, t.openVercel, true));
    }
    if (project.githubPages) {
      links.push(createExternalLink(catalog.pagesBase + project.slug + "/", t.openPages, !project.vercelUrl));
    }
    links.push(createExternalLink(catalog.githubBase + project.slug, t.viewGithub, !project.githubPages));
    els.modalLinks.replaceChildren.apply(els.modalLinks, links);

    if (typeof els.modal.showModal === "function") {
      els.modal.showModal();
    } else {
      els.modal.setAttribute("open", "open");
    }
  }

  function closeDialog(dlg) {
    if (!dlg) return;
    if (typeof dlg.close === "function" && dlg.open) {
      dlg.close();
    } else {
      dlg.removeAttribute("open");
    }
  }

  function openContact() {
    if (!els.contactModal) return;
    renderContactContent();
    if (typeof els.contactModal.showModal === "function") {
      els.contactModal.showModal();
    } else {
      els.contactModal.setAttribute("open", "open");
    }
  }

  function buildFeaturedItem(project, idx) {
    const t = tr();
    const li = document.createElement("li");
    li.className = "featured-item";

    const plateWrap = document.createElement("div");
    plateWrap.className = "featured-plate-wrap";
    const canvas = document.createElement("canvas");
    canvas.className = "featured-plate";
    canvas.setAttribute("aria-label", pTitle(project));
    plateWrap.appendChild(canvas);
    cardCanvases.push({ canvas: canvas, slug: project.slug });

    const body = document.createElement("div");
    body.className = "featured-body";

    const meta = document.createElement("div");
    meta.className = "featured-meta";

    const metaLeft = document.createElement("span");
    metaLeft.className = "featured-meta-left";

    const num = document.createElement("span");
    num.className = "item-num";
    num.textContent = padIndex(idx + 1);

    const lang = document.createElement("span");
    lang.textContent = project.language;

    metaLeft.appendChild(num);
    metaLeft.appendChild(lang);
    metaLeft.appendChild(createLicensePill(project));
    meta.appendChild(metaLeft);

    if (project.githubPages) {
      const live = document.createElement("span");
      live.className = "live-flag";
      live.textContent = t.liveBadge;
      meta.appendChild(live);
    }

    const title = document.createElement("h3");
    title.className = "featured-title";
    title.textContent = pTitle(project);

    const metric = document.createElement("p");
    metric.className = "featured-metric";
    metric.textContent = pMetric(project) || project.slug;

    const desc = document.createElement("p");
    desc.className = "featured-desc";
    desc.textContent = pDesc(project);

    const links = document.createElement("div");
    links.className = "item-links";

    if (project.githubPages) {
      const demoUrl = project.vercelUrl || (catalog.pagesBase + project.slug + "/");
      links.appendChild(createExternalLink(demoUrl, t.openApp, true));
    }
    links.appendChild(createExternalLink(catalog.githubBase + project.slug, t.sourceCode, !project.githubPages));

    const detailBtn = document.createElement("button");
    detailBtn.type = "button";
    detailBtn.className = "detail-btn";
    detailBtn.textContent = t.details;
    detailBtn.addEventListener("click", function () {
      openDossier(project);
    });
    links.appendChild(detailBtn);

    body.appendChild(meta);
    body.appendChild(title);
    body.appendChild(metric);
    body.appendChild(desc);
    body.appendChild(links);

    li.appendChild(plateWrap);
    li.appendChild(body);
    return li;
  }

  function renderFeatured() {
    cardCanvases.length = 0;
    const featured = catalog.projects.filter(function (p) { return p.featured; }).slice(0, 6);
    const items = featured.map(function (project, idx) {
      return buildFeaturedItem(project, idx);
    });
    els.featuredGrid.replaceChildren.apply(els.featuredGrid, items);
    if (visuals) {
      for (let i = 0; i < cardCanvases.length; i++) {
        visuals.drawCardDiagram(cardCanvases[i].canvas, cardCanvases[i].slug);
      }
    }
  }

  function toggleStackFilter(key) {
    state.stackFilter = state.stackFilter === key ? "" : key;
    state.kbdIndex = -1;
    updateStackStates();
    renderCatalog();
  }

  function updateStackStates() {
    const btns = els.stackLegend.querySelectorAll(".stack-leg-btn");
    btns.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.stackKey === state.stackFilter));
    });
    els.stackClear.hidden = !state.stackFilter;
    if (stackCtrl) stackCtrl.setActive(state.stackFilter);
  }

  function renderStackPanel() {
    const counts = {};
    catalog.projects.forEach(function (p) {
      const k = p.language;
      counts[k] = (counts[k] || 0) + 1;
    });
    const segments = Object.keys(counts).map(function (k) {
      return { key: k, label: k, count: counts[k] };
    }).sort(function (a, b) {
      return b.count - a.count;
    });

    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const legendBtns = segments.map(function (seg) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "stack-leg-btn";
      btn.dataset.stackKey = seg.key;
      btn.setAttribute("aria-pressed", String(state.stackFilter === seg.key));

      const sw = document.createElement("span");
      const cls = visuals ? visuals.getStackStyle(seg.key, isDark).cls : "sw-other";
      sw.className = "stack-swatch " + cls;
      sw.setAttribute("aria-hidden", "true");

      const txt = document.createElement("span");
      txt.textContent = seg.label + " (" + seg.count + ")";

      btn.appendChild(sw);
      btn.appendChild(txt);
      btn.addEventListener("click", function () {
        toggleStackFilter(seg.key);
      });
      return btn;
    });
    els.stackLegend.replaceChildren.apply(els.stackLegend, legendBtns);

    if (visuals && els.stackCanvas) {
      stackCtrl = visuals.createStackBar(els.stackCanvas, segments, toggleStackFilter);
    }

    els.stackClear.addEventListener("click", function () {
      state.stackFilter = "";
      updateStackStates();
      renderCatalog();
    });
  }

  function countForCategory(categoryId) {
    if (categoryId === "principais") {
      return catalog.projects.filter(function (p) { return !p.study; }).length;
    }
    return catalog.projects.filter(function (p) {
      return p.category === categoryId;
    }).length;
  }

  function renderCategories() {
    const buttons = catalog.categories.map(function (cat) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cat-btn";
      btn.dataset.category = cat.id;
      btn.setAttribute("aria-pressed", String(state.category === cat.id));

      const label = document.createElement("span");
      label.textContent = catLabel(cat);

      const count = document.createElement("span");
      count.className = "cat-count";
      count.textContent = String(countForCategory(cat.id));

      btn.appendChild(label);
      btn.appendChild(count);

      btn.addEventListener("click", function () {
        state.category = cat.id;
        state.kbdIndex = -1;
        updateCategoryStates();
        renderCatalog();
      });

      return btn;
    });

    els.categoryBar.replaceChildren.apply(els.categoryBar, buttons);
  }

  function updateCategoryStates() {
    const buttons = els.categoryBar.querySelectorAll(".cat-btn");
    buttons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.dataset.category === state.category));
    });
  }

  function matchesFilters(project, normalizedQuery) {
    if (state.category === "principais") {
      if (!normalizedQuery && !state.liveOnly && !state.apacheOnly && !state.stackFilter && project.study) {
        return false;
      }
    } else if (project.category !== state.category) {
      return false;
    }
    if (state.stackFilter && project.language !== state.stackFilter) {
      return false;
    }
    if (state.liveOnly && !project.githubPages) {
      return false;
    }
    if (state.apacheOnly && getLicense(project) !== "Apache-2.0") {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = normalizeText(
      [
        project.title,
        project.titleEn || "",
        project.slug,
        project.description,
        project.descriptionEn || "",
        project.language,
        project.stack,
        getLicense(project),
        project.metric || "",
        project.metricEn || "",
        (project.topics || []).join(" ")
      ].join(" ")
    );
    return haystack.indexOf(normalizedQuery) !== -1;
  }

  function buildLedgerRow(project, idx) {
    const t = tr();
    const li = document.createElement("li");
    li.className = "ledger-row";
    if (idx === state.kbdIndex) {
      li.classList.add("is-kbd-active");
    }

    const num = document.createElement("span");
    num.className = "row-idx";
    num.textContent = padIndex(idx + 1);

    const nameWrap = document.createElement("div");
    nameWrap.className = "row-name-wrap";

    const titleBtn = document.createElement("button");
    titleBtn.type = "button";
    titleBtn.className = "row-title-btn";
    titleBtn.textContent = pTitle(project);
    titleBtn.addEventListener("click", function () {
      openDossier(project);
    });

    const slug = document.createElement("span");
    slug.className = "row-slug";
    slug.textContent = project.slug;

    nameWrap.appendChild(titleBtn);
    nameWrap.appendChild(slug);

    const desc = document.createElement("p");
    desc.className = "row-desc";
    desc.textContent = pDesc(project);

    const stackWrap = document.createElement("div");
    stackWrap.className = "row-stack-wrap";
    const stack = document.createElement("span");
    stack.className = "row-stack";
    stack.textContent = project.language;
    stackWrap.appendChild(stack);
    if (getLicense(project) === "Apache-2.0") {
      stackWrap.appendChild(createLicensePill(project));
    }
    if (project.study) {
      const st = document.createElement("span");
      st.className = "license-pill study-pill";
      st.textContent = t.studyBadge;
      stackWrap.appendChild(st);
    }

    const links = document.createElement("div");
    links.className = "row-links";

    const detBtn = document.createElement("button");
    detBtn.type = "button";
    detBtn.className = "detail-btn";
    detBtn.textContent = t.details;
    detBtn.addEventListener("click", function () {
      openDossier(project);
    });
    links.appendChild(detBtn);

    if (project.githubPages) {
      const demoUrl = project.vercelUrl || (catalog.pagesBase + project.slug + "/");
      links.appendChild(createExternalLink(demoUrl, t.demoShort, true));
    }
    links.appendChild(createExternalLink(catalog.githubBase + project.slug, t.repoShort, !project.githubPages));

    li.appendChild(num);
    li.appendChild(nameWrap);
    li.appendChild(desc);
    li.appendChild(stackWrap);
    li.appendChild(links);

    return li;
  }

  function getOrderedProjects() {
    const base = catalog.projects.slice();
    if (state.sortMode === "az") {
      return base.sort(function (a, b) {
        return pTitle(a).localeCompare(pTitle(b), state.lang === "en" ? "en" : "pt-BR");
      });
    }
    if (state.sortMode === "live") {
      return base.sort(function (a, b) {
        const la = a.githubPages ? 1 : 0;
        const lb = b.githubPages ? 1 : 0;
        if (lb !== la) return lb - la;
        const sa = a.category === "pesquisa-sota" ? 1 : 0;
        const sb = b.category === "pesquisa-sota" ? 1 : 0;
        return sb - sa;
      });
    }
    const sota = base.filter(function (p) { return p.category === "pesquisa-sota"; });
    const rest = base.filter(function (p) { return p.category !== "pesquisa-sota"; });
    return sota.concat(rest);
  }

  function renderCatalog() {
    const t = tr();
    const ordered = getOrderedProjects();
    const normalizedQuery = normalizeText(state.query.trim());
    const filtered = ordered.filter(function (project) {
      return matchesFilters(project, normalizedQuery);
    });
    state.filtered = filtered;

    const totalAll = ordered.length;
    const coreCount = ordered.filter(function (p) { return !p.study; }).length;
    if (state.category === "principais" && !normalizedQuery && !state.stackFilter && !state.liveOnly && !state.apacheOnly) {
      els.resultsCount.textContent = coreCount + " " + t.countAll;
    } else if (filtered.length === totalAll) {
      els.resultsCount.textContent = totalAll + " " + t.countAll;
    } else {
      els.resultsCount.textContent = filtered.length + " " + t.countOf + " " + totalAll;
    }

    const studyCount = catalog.projects.filter(function (p) { return p.study; }).length;
    const showStudyLink = state.category === "principais" && !normalizedQuery && !state.stackFilter && !state.liveOnly && !state.apacheOnly && studyCount > 0;
    els.studyLinkRow.hidden = !showStudyLink;
    if (showStudyLink) {
      els.studyLinkBtn.textContent = t.studyLink(studyCount);
    }

    if (filtered.length === 0) {
      els.projectsGrid.replaceChildren();
      els.emptyState.hidden = false;
      return;
    }

    els.emptyState.hidden = true;
    const rows = filtered.map(function (project, idx) {
      return buildLedgerRow(project, idx);
    });
    els.projectsGrid.replaceChildren.apply(els.projectsGrid, rows);
  }

  function resetAllFilters() {
    state.query = "";
    state.category = "principais";
    state.stackFilter = "";
    state.liveOnly = false;
    state.apacheOnly = false;
    state.sortMode = "sota";
    state.kbdIndex = -1;
    els.searchInput.value = "";
    els.clearSearch.hidden = true;
    els.liveOnlyToggle.setAttribute("aria-pressed", "false");
    els.apacheOnlyToggle.setAttribute("aria-pressed", "false");
    els.sortSelect.value = "sota";
    updateCategoryStates();
    updateStackStates();
    renderCatalog();
  }

  function scrollToCatalog() {
    const section = document.getElementById("catalogo");
    if (section && typeof section.scrollIntoView === "function") {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function focusSearch() {
    scrollToCatalog();
    window.setTimeout(function () {
      els.searchInput.focus();
      els.searchInput.select();
    }, 60);
  }

  function applyStatShortcut(mode) {
    resetAllFilters();
    if (mode === "sota") {
      state.category = "pesquisa-sota";
      updateCategoryStates();
    } else if (mode === "live") {
      state.liveOnly = true;
      els.liveOnlyToggle.setAttribute("aria-pressed", "true");
    } else if (mode === "apache") {
      state.apacheOnly = true;
      els.apacheOnlyToggle.setAttribute("aria-pressed", "true");
    }
    renderCatalog();
    scrollToCatalog();
  }

  function updateKbdHighlight() {
    const rows = els.projectsGrid.querySelectorAll(".ledger-row");
    rows.forEach(function (row, idx) {
      row.classList.toggle("is-kbd-active", idx === state.kbdIndex);
      if (idx === state.kbdIndex && typeof row.scrollIntoView === "function") {
        row.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function toggleLang() {
    state.lang = state.lang === "en" ? "pt" : "en";
    writeStorage(LANG_KEY, state.lang);
    applyLangTexts();
    renderFeatured();
    renderCategories();
    renderCatalog();
  }

  function bindControls() {
    els.langToggle.addEventListener("click", toggleLang);
    els.contactOpen.addEventListener("click", openContact);
    els.contactClose.addEventListener("click", function () { closeDialog(els.contactModal); });
    els.contactModal.addEventListener("click", function (ev) {
      if (ev.target === els.contactModal) closeDialog(els.contactModal);
    });
    els.printCvBtn.addEventListener("click", function () {
      renderPrintCv();
      closeDialog(els.contactModal);
      window.print();
    });

    els.statBtnTotal.addEventListener("click", function () { applyStatShortcut("total"); });
    els.statBtnSota.addEventListener("click", function () { applyStatShortcut("sota"); });
    els.statBtnLive.addEventListener("click", function () { applyStatShortcut("live"); });
    els.statBtnApache.addEventListener("click", function () { applyStatShortcut("apache"); });

    els.studyLinkBtn.addEventListener("click", function () {
      state.category = "estudos";
      state.kbdIndex = -1;
      updateCategoryStates();
      renderCatalog();
    });

    els.searchInput.addEventListener("input", function (event) {
      state.query = event.target.value;
      state.kbdIndex = -1;
      els.clearSearch.hidden = state.query.length === 0;
      renderCatalog();
    });

    els.clearSearch.addEventListener("click", function () {
      state.query = "";
      state.kbdIndex = -1;
      els.searchInput.value = "";
      els.clearSearch.hidden = true;
      els.searchInput.focus();
      renderCatalog();
    });

    els.liveOnlyToggle.addEventListener("click", function () {
      state.liveOnly = !state.liveOnly;
      state.kbdIndex = -1;
      els.liveOnlyToggle.setAttribute("aria-pressed", String(state.liveOnly));
      renderCatalog();
    });

    els.apacheOnlyToggle.addEventListener("click", function () {
      state.apacheOnly = !state.apacheOnly;
      state.kbdIndex = -1;
      els.apacheOnlyToggle.setAttribute("aria-pressed", String(state.apacheOnly));
      renderCatalog();
    });

    els.sortSelect.addEventListener("change", function () {
      state.sortMode = els.sortSelect.value;
      state.kbdIndex = -1;
      renderCatalog();
    });

    els.cmdOpen.addEventListener("click", focusSearch);
    els.resetFilters.addEventListener("click", resetAllFilters);

    els.modalClose.addEventListener("click", function () { closeDialog(els.modal); });
    els.modal.addEventListener("click", function (ev) {
      if (ev.target === els.modal) closeDialog(els.modal);
    });

    document.addEventListener("keydown", function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        focusSearch();
        return;
      }
      if ((els.modal && els.modal.open) || (els.contactModal && els.contactModal.open)) {
        return;
      }
      if (event.key === "/" && document.activeElement !== els.searchInput) {
        const tag = document.activeElement ? document.activeElement.tagName : "";
        if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
          event.preventDefault();
          focusSearch();
        }
        return;
      }
      if (document.activeElement === els.searchInput && state.filtered.length > 0) {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          state.kbdIndex = Math.min(state.filtered.length - 1, state.kbdIndex + 1);
          updateKbdHighlight();
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          state.kbdIndex = Math.max(0, state.kbdIndex - 1);
          updateKbdHighlight();
        } else if (event.key === "Enter" && state.kbdIndex >= 0) {
          event.preventDefault();
          openDossier(state.filtered[state.kbdIndex]);
        }
      }
    });

    window.addEventListener("resize", repaintAllVisuals);
  }

  function initHero() {
    if (!visuals || !els.heroCanvas) return;
    const tabs = Array.prototype.slice.call(document.querySelectorAll(".wb-tab"));
    heroCtrl = visuals.createHeroWorkbench({
      canvas: els.heroCanvas,
      readoutEl: els.heroReadout,
      primaryLink: els.heroPrimary,
      secondaryLink: els.heroSecondary,
      tabs: tabs,
      initialLang: state.lang
    });
  }

  state.lang = readInitialLang();
  initTheme();
  renderStats();
  initHero();
  applyLangTexts();
  renderFeatured();
  renderStackPanel();
  renderCategories();
  bindControls();
  renderCatalog();
})();
