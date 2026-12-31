(function () {
  "use strict";

  const THEME_KEY = "c12v-theme";
  const catalog = window.PORTFOLIO_CATALOG;
  if (!catalog || !Array.isArray(catalog.projects)) {
    return;
  }

  const state = {
    query: "",
    category: "todos",
    liveOnly: false
  };

  const els = {
    themeToggle: document.getElementById("theme-toggle"),
    themeLabel: document.getElementById("theme-label"),
    statTotal: document.getElementById("stat-total"),
    statLive: document.getElementById("stat-live"),
    statLangs: document.getElementById("stat-langs"),
    statVercel: document.getElementById("stat-vercel"),
    featuredGrid: document.getElementById("featured-grid"),
    searchInput: document.getElementById("search-input"),
    clearSearch: document.getElementById("clear-search"),
    liveOnlyToggle: document.getElementById("live-only-toggle"),
    categoryBar: document.getElementById("category-bar"),
    resultsCount: document.getElementById("results-count"),
    projectsGrid: document.getElementById("projects-grid"),
    emptyState: document.getElementById("empty-state"),
    resetFilters: document.getElementById("reset-filters")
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

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", theme);
    els.themeToggle.setAttribute("aria-pressed", String(isDark));
    els.themeLabel.textContent = isDark ? "Claro" : "Escuro";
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
    const languages = new Set(projects.map(function (p) { return p.language; }));

    els.statTotal.textContent = String(projects.length);
    els.statLive.textContent = String(liveCount);
    els.statLangs.textContent = String(languages.size);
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

  function buildFeaturedItem(project, idx) {
    const li = document.createElement("li");
    li.className = "featured-item";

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

    const slug = document.createElement("p");
    slug.className = "featured-slug";
    slug.textContent = project.slug;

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

    li.appendChild(meta);
    li.appendChild(title);
    li.appendChild(slug);
    li.appendChild(desc);
    li.appendChild(links);

    return li;
  }

  function renderFeatured() {
    const featured = catalog.projects.filter(function (p) { return p.featured; }).slice(0, 6);
    const items = featured.map(function (project, idx) {
      return buildFeaturedItem(project, idx);
    });
    els.featuredGrid.replaceChildren.apply(els.featuredGrid, items);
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
    if (state.liveOnly && !project.githubPages) {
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
        project.topics.join(" ")
      ].join(" ")
    );
    return haystack.indexOf(normalizedQuery) !== -1;
  }

  function buildLedgerRow(project, idx) {
    const li = document.createElement("li");
    li.className = "ledger-row";

    const num = document.createElement("span");
    num.className = "row-idx";
    num.textContent = padIndex(idx + 1);

    const nameWrap = document.createElement("div");
    nameWrap.className = "row-name-wrap";

    const title = document.createElement("p");
    title.className = "row-title";
    title.textContent = project.title;

    const slug = document.createElement("span");
    slug.className = "row-slug";
    slug.textContent = project.slug;

    nameWrap.appendChild(title);
    nameWrap.appendChild(slug);

    const desc = document.createElement("p");
    desc.className = "row-desc";
    desc.textContent = project.description;

    const stack = document.createElement("span");
    stack.className = "row-stack";
    stack.textContent = project.language;

    const links = document.createElement("div");
    links.className = "row-links";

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
    const sota = catalog.projects.filter(function (p) { return p.category === "pesquisa-sota"; });
    const rest = catalog.projects.filter(function (p) { return p.category !== "pesquisa-sota"; });
    return sota.concat(rest);
  }

  function renderCatalog() {
    const ordered = getOrderedProjects();
    const normalizedQuery = normalizeText(state.query.trim());
    const filtered = ordered.filter(function (project) {
      return matchesFilters(project, normalizedQuery);
    });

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
    state.liveOnly = false;
    els.searchInput.value = "";
    els.clearSearch.hidden = true;
    els.liveOnlyToggle.setAttribute("aria-pressed", "false");
    updateCategoryStates();
    renderCatalog();
  }

  function bindControls() {
    els.searchInput.addEventListener("input", function (event) {
      state.query = event.target.value;
      els.clearSearch.hidden = state.query.length === 0;
      renderCatalog();
    });

    els.clearSearch.addEventListener("click", function () {
      state.query = "";
      els.searchInput.value = "";
      els.clearSearch.hidden = true;
      els.searchInput.focus();
      renderCatalog();
    });

    els.liveOnlyToggle.addEventListener("click", function () {
      state.liveOnly = !state.liveOnly;
      els.liveOnlyToggle.setAttribute("aria-pressed", String(state.liveOnly));
      renderCatalog();
    });

    els.resetFilters.addEventListener("click", resetAllFilters);

    document.addEventListener("keydown", function (event) {
      if (event.key === "/" && document.activeElement !== els.searchInput) {
        const tag = document.activeElement ? document.activeElement.tagName : "";
        if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
          event.preventDefault();
          els.searchInput.focus();
        }
      }
    });
  }

  initTheme();
  renderStats();
  renderFeatured();
  renderCategories();
  bindControls();
  renderCatalog();
})();
