(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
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
    themeIcon: document.getElementById("theme-icon"),
    themeLabel: document.getElementById("theme-label"),
    statTotal: document.getElementById("stat-total"),
    statLive: document.getElementById("stat-live"),
    statLangs: document.getElementById("stat-langs"),
    statVercel: document.getElementById("stat-vercel"),
    featuredGrid: document.getElementById("featured-grid"),
    searchIcon: document.getElementById("search-icon"),
    searchInput: document.getElementById("search-input"),
    clearSearch: document.getElementById("clear-search"),
    liveOnlyToggle: document.getElementById("live-only-toggle"),
    categoryBar: document.getElementById("category-bar"),
    resultsCount: document.getElementById("results-count"),
    projectsGrid: document.getElementById("projects-grid"),
    emptyState: document.getElementById("empty-state"),
    resetFilters: document.getElementById("reset-filters")
  };

  function createSvg(paths, size) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("width", String(size || 15));
    svg.setAttribute("height", String(size || 15));
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    paths.forEach(function (spec) {
      const node = document.createElementNS(SVG_NS, spec.tag);
      Object.keys(spec.attrs).forEach(function (key) {
        node.setAttribute(key, spec.attrs[key]);
      });
      svg.appendChild(node);
    });
    return svg;
  }

  function buildMoonIcon() {
    return createSvg([
      { tag: "path", attrs: { d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" } }
    ], 15);
  }

  function buildSunIcon() {
    return createSvg([
      { tag: "circle", attrs: { cx: "12", cy: "12", r: "4" } },
      { tag: "path", attrs: { d: "M12 2v2" } },
      { tag: "path", attrs: { d: "M12 20v2" } },
      { tag: "path", attrs: { d: "m4.93 4.93 1.41 1.41" } },
      { tag: "path", attrs: { d: "m17.66 17.66 1.41 1.41" } },
      { tag: "path", attrs: { d: "M2 12h2" } },
      { tag: "path", attrs: { d: "M20 12h2" } },
      { tag: "path", attrs: { d: "m6.34 17.66-1.41 1.41" } },
      { tag: "path", attrs: { d: "m19.07 4.93-1.41 1.41" } }
    ], 15);
  }

  function buildSearchIcon() {
    return createSvg([
      { tag: "circle", attrs: { cx: "11", cy: "11", r: "8" } },
      { tag: "path", attrs: { d: "m21 21-4.3-4.3" } }
    ], 15);
  }

  function buildExternalIcon() {
    return createSvg([
      { tag: "path", attrs: { d: "M15 3h6v6" } },
      { tag: "path", attrs: { d: "M10 14 21 3" } },
      { tag: "path", attrs: { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" } }
    ], 13);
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
    els.themeIcon.replaceChildren(isDark ? buildSunIcon() : buildMoonIcon());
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

  function buildBadge(text, className) {
    const span = document.createElement("span");
    span.className = "badge " + className;
    span.textContent = text;
    return span;
  }

  function applyTopicFilter(topic) {
    state.query = topic;
    els.searchInput.value = topic;
    els.clearSearch.hidden = false;
    renderCatalog();
    const section = document.getElementById("catalogo");
    if (section && section.scrollIntoView) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function buildProjectCard(project, isFeatured) {
    const article = document.createElement("article");
    article.className = isFeatured ? "project-card featured-card" : "project-card";

    const top = document.createElement("div");
    top.className = "card-top";

    const badges = document.createElement("div");
    badges.className = "badge-group";
    badges.appendChild(buildBadge(project.language, "badge-" + project.stack));
    if (project.vercelReady) {
      badges.appendChild(buildBadge("Vercel", "badge-vercel"));
    }
    top.appendChild(badges);

    if (project.githubPages) {
      top.appendChild(buildBadge("Ao vivo", "badge-live"));
    }

    const title = document.createElement("h3");
    title.className = "card-title";
    title.textContent = project.title;

    const slug = document.createElement("p");
    slug.className = "card-slug";
    slug.textContent = project.slug;

    const desc = document.createElement("p");
    desc.className = "card-desc";
    desc.textContent = project.description;

    const topicsWrap = document.createElement("div");
    topicsWrap.className = "topics-list";
    project.topics.forEach(function (topic) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "topic-chip";
      chip.textContent = "#" + topic;
      chip.setAttribute("aria-label", "Filtrar por tópico " + topic);
      chip.addEventListener("click", function () {
        applyTopicFilter(topic);
      });
      topicsWrap.appendChild(chip);
    });

    const actions = document.createElement("div");
    actions.className = "card-actions";

    if (project.githubPages) {
      const liveLink = document.createElement("a");
      liveLink.className = "btn-link btn-primary";
      liveLink.href = catalog.pagesBase + project.slug + "/";
      liveLink.target = "_blank";
      liveLink.rel = "noopener noreferrer";
      liveLink.textContent = "Abrir App";
      liveLink.appendChild(buildExternalIcon());
      actions.appendChild(liveLink);
    }

    const repoLink = document.createElement("a");
    repoLink.className = project.githubPages ? "btn-link btn-secondary" : "btn-link btn-primary";
    repoLink.href = catalog.githubBase + project.slug;
    repoLink.target = "_blank";
    repoLink.rel = "noopener noreferrer";
    repoLink.textContent = "GitHub";
    repoLink.appendChild(buildExternalIcon());
    actions.appendChild(repoLink);

    article.appendChild(top);
    article.appendChild(title);
    article.appendChild(slug);
    article.appendChild(desc);
    article.appendChild(topicsWrap);
    article.appendChild(actions);

    return article;
  }

  function renderFeatured() {
    const featured = catalog.projects.filter(function (p) { return p.featured; }).slice(0, 6);
    const cards = featured.map(function (project) {
      return buildProjectCard(project, true);
    });
    els.featuredGrid.replaceChildren.apply(els.featuredGrid, cards);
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

  function renderCatalog() {
    const normalizedQuery = normalizeText(state.query.trim());
    const filtered = catalog.projects.filter(function (project) {
      return matchesFilters(project, normalizedQuery);
    });

    const total = catalog.projects.length;
    if (filtered.length === total) {
      els.resultsCount.textContent = total + " projetos";
    } else if (filtered.length === 1) {
      els.resultsCount.textContent = "1 de " + total + " projetos";
    } else {
      els.resultsCount.textContent = filtered.length + " de " + total + " projetos";
    }

    if (filtered.length === 0) {
      els.projectsGrid.replaceChildren();
      els.emptyState.hidden = false;
      return;
    }

    els.emptyState.hidden = true;
    const cards = filtered.map(function (project) {
      return buildProjectCard(project, false);
    });
    els.projectsGrid.replaceChildren.apply(els.projectsGrid, cards);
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
    els.searchIcon.replaceChildren(buildSearchIcon());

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
  }

  initTheme();
  renderStats();
  renderFeatured();
  renderCategories();
  bindControls();
  renderCatalog();
})();
