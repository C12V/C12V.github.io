(function () {
  "use strict";

  const THEME_KEY = "c12v-theme";
  const catalog = window.PORTFOLIO_CATALOG;
  const visuals = window.PORTFOLIO_VISUALS;
  if (!catalog || !Array.isArray(catalog.projects)) {
    return;
  }

  const state = {
    query: "",
    category: "todos",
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
    themeToggle: document.getElementById("theme-toggle"),
    themeLabel: document.getElementById("theme-label"),
    cmdOpen: document.getElementById("cmd-open"),
    statTotal: document.getElementById("stat-total"),
    statLive: document.getElementById("stat-live"),
    statApache: document.getElementById("stat-apache"),
    statVercel: document.getElementById("stat-vercel"),
    heroCanvas: document.getElementById("hero-canvas"),
    heroReadout: document.getElementById("hero-readout"),
    heroPrimary: document.getElementById("hero-link-primary"),
    heroSecondary: document.getElementById("hero-link-secondary"),
    featuredGrid: document.getElementById("featured-grid"),
    stackCanvas: document.getElementById("stack-canvas"),
    stackLegend: document.getElementById("stack-legend"),
    stackClear: document.getElementById("stack-clear"),
    searchInput: document.getElementById("search-input"),
    clearSearch: document.getElementById("clear-search"),
    apacheOnlyToggle: document.getElementById("apache-only-toggle"),
    liveOnlyToggle: document.getElementById("live-only-toggle"),
    sortSelect: document.getElementById("sort-select"),
    categoryBar: document.getElementById("category-bar"),
    resultsCount: document.getElementById("results-count"),
    projectsGrid: document.getElementById("projects-grid"),
    emptyState: document.getElementById("empty-state"),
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
    modalLinks: document.getElementById("modal-links")
  };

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
        return catalog.categories[i].label;
      }
    }
    return categoryId;
  }

  function readStoredTheme() {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") {
        return saved;
      }
    } catch (_err) {
      return null;
    }
    return null;
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch (_err) {
      return;
    }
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

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", theme);
    els.themeToggle.setAttribute("aria-pressed", String(isDark));
    els.themeLabel.textContent = isDark ? "Claro" : "Escuro";
    repaintAllVisuals();
  }

  function initTheme() {
    const stored = readStoredTheme();
    if (stored) {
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
      saveTheme(next);
    });
  }

  function renderStats() {
    const projects = catalog.projects;
    const liveCount = projects.filter(function (p) { return p.githubPages; }).length;
    const vercelCount = projects.filter(function (p) { return p.vercelReady; }).length;
    const apacheCount = projects.filter(function (p) { return getLicense(p) === "Apache-2.0"; }).length;

    els.statTotal.textContent = String(projects.length);
    els.statLive.textContent = String(liveCount);
    els.statApache.textContent = String(apacheCount);
    els.statVercel.textContent = String(vercelCount);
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
    els.modalKicker.textContent = getCategoryLabel(project.category) + " · " + project.language;
    els.modalTitle.textContent = project.title;
    els.modalSlug.textContent = project.slug;

    const badges = [createLicensePill(project)];
    if (project.githubPages) {
      const live = document.createElement("span");
      live.className = "license-pill";
      live.textContent = "Demo ao vivo";
      badges.push(live);
    }
    if (project.vercelReady) {
      const vc = document.createElement("span");
      vc.className = "license-pill";
      vc.textContent = "Vercel CSP estrita";
      badges.push(vc);
    }
    els.modalBadges.replaceChildren.apply(els.modalBadges, badges);

    if (project.metric) {
      els.modalMetric.textContent = project.metric;
      els.modalMetric.hidden = false;
    } else {
      els.modalMetric.hidden = true;
    }

    els.modalDesc.textContent = project.description;

    const chips = (project.topics || []).map(function (topic) {
      const chip = document.createElement("span");
      chip.className = "topic-chip";
      chip.textContent = topic;
      return chip;
    });
    els.modalTopics.replaceChildren.apply(els.modalTopics, chips);

    const links = [];
    if (project.vercelUrl) {
      links.push(createExternalLink(project.vercelUrl, "Abrir Demo na Vercel ↗", true));
    }
    if (project.githubPages) {
      links.push(createExternalLink(catalog.pagesBase + project.slug + "/", "Abrir GitHub Pages ↗", !project.vercelUrl));
    }
    links.push(createExternalLink(catalog.githubBase + project.slug, "Ver Código no GitHub ↗", !project.githubPages));
    els.modalLinks.replaceChildren.apply(els.modalLinks, links);

    if (typeof els.modal.showModal === "function") {
      els.modal.showModal();
    } else {
      els.modal.setAttribute("open", "open");
    }
  }

  function closeDossier() {
    if (!els.modal) return;
    if (typeof els.modal.close === "function" && els.modal.open) {
      els.modal.close();
    } else {
      els.modal.removeAttribute("open");
    }
  }

  function buildFeaturedItem(project, idx) {
    const li = document.createElement("li");
    li.className = "featured-item";

    const plateWrap = document.createElement("div");
    plateWrap.className = "featured-plate-wrap";
    const canvas = document.createElement("canvas");
    canvas.className = "featured-plate";
    canvas.setAttribute("aria-label", "Diagrama técnico de " + project.title);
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
      live.textContent = "Ao vivo";
      meta.appendChild(live);
    }

    const title = document.createElement("h3");
    title.className = "featured-title";
    title.textContent = project.title;

    const metric = document.createElement("p");
    metric.className = "featured-metric";
    metric.textContent = project.metric || project.slug;

    const desc = document.createElement("p");
    desc.className = "featured-desc";
    desc.textContent = project.description;

    const links = document.createElement("div");
    links.className = "item-links";

    if (project.githubPages) {
      const demoUrl = project.vercelUrl || (catalog.pagesBase + project.slug + "/");
      links.appendChild(createExternalLink(demoUrl, "Abrir app ↗", true));
    }
    links.appendChild(createExternalLink(catalog.githubBase + project.slug, "Código ↗", !project.githubPages));

    const detailBtn = document.createElement("button");
    detailBtn.type = "button";
    detailBtn.className = "detail-btn";
    detailBtn.textContent = "Detalhes";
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

    const legendBtns = segments.map(function (seg, i) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "stack-leg-btn";
      btn.dataset.stackKey = seg.key;
      btn.setAttribute("aria-pressed", "false");

      const sw = document.createElement("span");
      sw.className = "stack-swatch sw-" + (i % 5);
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
    if (categoryId === "todos") {
      return catalog.projects.length;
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
      label.textContent = cat.label;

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
    if (state.category !== "todos" && project.category !== state.category) {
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
        project.slug,
        project.description,
        project.language,
        project.stack,
        getLicense(project),
        project.metric || "",
        (project.topics || []).join(" ")
      ].join(" ")
    );
    return haystack.indexOf(normalizedQuery) !== -1;
  }

  function buildLedgerRow(project, idx) {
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
    titleBtn.textContent = project.title;
    titleBtn.addEventListener("click", function () {
      openDossier(project);
    });

    const submeta = document.createElement("div");
    submeta.className = "row-submeta";

    const slug = document.createElement("span");
    slug.className = "row-slug";
    slug.textContent = project.slug;
    submeta.appendChild(slug);

    if (getLicense(project) === "Apache-2.0") {
      submeta.appendChild(createLicensePill(project));
    }

    nameWrap.appendChild(titleBtn);
    nameWrap.appendChild(submeta);

    const desc = document.createElement("p");
    desc.className = "row-desc";
    desc.textContent = project.description;

    const stack = document.createElement("span");
    stack.className = "row-stack";
    stack.textContent = project.language;

    const links = document.createElement("div");
    links.className = "row-links";

    const detBtn = document.createElement("button");
    detBtn.type = "button";
    detBtn.className = "detail-btn";
    detBtn.textContent = "Detalhes";
    detBtn.addEventListener("click", function () {
      openDossier(project);
    });
    links.appendChild(detBtn);

    if (project.githubPages) {
      const demoUrl = project.vercelUrl || (catalog.pagesBase + project.slug + "/");
      links.appendChild(createExternalLink(demoUrl, "Demo ↗", true));
    }
    links.appendChild(createExternalLink(catalog.githubBase + project.slug, "Repo ↗", !project.githubPages));

    li.appendChild(num);
    li.appendChild(nameWrap);
    li.appendChild(desc);
    li.appendChild(stack);
    li.appendChild(links);

    return li;
  }

  function getOrderedProjects() {
    const base = catalog.projects.slice();
    if (state.sortMode === "az") {
      return base.sort(function (a, b) {
        return a.title.localeCompare(b.title, "pt-BR");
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
    const ordered = getOrderedProjects();
    const normalizedQuery = normalizeText(state.query.trim());
    const filtered = ordered.filter(function (project) {
      return matchesFilters(project, normalizedQuery);
    });
    state.filtered = filtered;

    const total = ordered.length;
    if (filtered.length === total) {
      els.resultsCount.textContent = total + " projetos";
    } else if (filtered.length === 1) {
      els.resultsCount.textContent = "1 de " + total;
    } else {
      els.resultsCount.textContent = filtered.length + " de " + total;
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
    state.category = "todos";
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

  function focusSearch() {
    const section = document.getElementById("catalogo");
    if (section && typeof section.scrollIntoView === "function") {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    window.setTimeout(function () {
      els.searchInput.focus();
      els.searchInput.select();
    }, 60);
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

  function bindControls() {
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

    els.modalClose.addEventListener("click", closeDossier);
    els.modal.addEventListener("click", function (ev) {
      if (ev.target === els.modal) {
        closeDossier();
      }
    });

    document.addEventListener("keydown", function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        focusSearch();
        return;
      }
      if (els.modal && els.modal.open) {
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
      tabs: tabs
    });
  }

  initTheme();
  renderStats();
  initHero();
  renderFeatured();
  renderStackPanel();
  renderCategories();
  bindControls();
  renderCatalog();
})();
