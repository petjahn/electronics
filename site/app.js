// =============================================================================
// petjahn / electronics – GitHub Pages SPA dokumentációs motor
// =============================================================================

(function () {
  const appEl = document.getElementById("app");
  const breadcrumbEl = document.getElementById("breadcrumb-nav");
  const mobileNavBtn = document.getElementById("mobile-nav-btn");
  const themeToggleBtn = document.getElementById("theme-toggle");
  const progressBarEl = document.getElementById("reading-progress");
  const githubRepoLinkEl = document.getElementById("github-repo-link");

  let catalog = null;
  const mdCache = new Map();
  let tocObserver = null;
  let currentRouteKey = "";

  // ---------------------------------------------------------------------------
  // Segédfüggvények
  // ---------------------------------------------------------------------------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function slugify(text) {
    return String(text)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  }

  function resolveRelativePath(baseFile, relHref) {
    const baseParts = baseFile.split("/");
    baseParts.pop(); // remove filename
    const relParts = relHref.split("/");
    for (const part of relParts) {
      if (!part || part === ".") continue;
      if (part === "..") baseParts.pop();
      else baseParts.push(part);
    }
    return baseParts.join("/");
  }

  function getTheme() {
    return document.documentElement.getAttribute("data-theme") || "light";
  }

  function initMermaid() {
    if (!window.mermaid) return;
    const isDark = getTheme() === "dark";
    window.mermaid.initialize({
      startOnLoad: false,
      securityLevel: "loose",
      theme: "base",
      themeVariables: isDark
        ? {
            background: "#1c1b18",
            primaryColor: "#24221e",
            primaryTextColor: "#f2efe9",
            primaryBorderColor: "#5c574d",
            lineColor: "#9e988c",
            secondaryColor: "#2a2722",
            tertiaryColor: "#141311",
            clusterBkg: "#181714",
            clusterBorder: "#423f37",
            fontFamily: "Plus Jakarta Sans, system-ui, sans-serif",
            fontSize: "14px"
          }
        : {
            background: "#ffffff",
            primaryColor: "#f7f5f0",
            primaryTextColor: "#1a1917",
            primaryBorderColor: "#b84a27",
            lineColor: "#656058",
            secondaryColor: "#f0ede6",
            tertiaryColor: "#ffffff",
            clusterBkg: "#fbfaf7",
            clusterBorder: "#cfc9bc",
            fontFamily: "Plus Jakarta Sans, system-ui, sans-serif",
            fontSize: "14px"
          }
    });
  }

  // ---------------------------------------------------------------------------
  // Téma váltás + olvasási sáv
  // ---------------------------------------------------------------------------
  themeToggleBtn.addEventListener("click", () => {
    const next = getTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("electronics_theme", next);
    initMermaid();
    renderCurrentRoute(true);
  });

  window.addEventListener(
    "scroll",
    () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressBarEl.style.width = `${pct}%`;
    },
    { passive: true }
  );

  // ---------------------------------------------------------------------------
  // Mobil oldalsáv fiók
  // ---------------------------------------------------------------------------
  function setMobileSidebar(open) {
    const sidebar = document.querySelector(".doc-sidebar");
    const backdrop = document.querySelector(".sidebar-backdrop");
    if (!sidebar || !backdrop) return;
    sidebar.classList.toggle("open", open);
    backdrop.classList.toggle("open", open);
    mobileNavBtn.setAttribute("aria-expanded", String(open));
  }

  mobileNavBtn.addEventListener("click", () => {
    const sidebar = document.querySelector(".doc-sidebar");
    const isOpen = sidebar && sidebar.classList.contains("open");
    setMobileSidebar(!isOpen);
  });

  // ---------------------------------------------------------------------------
  // Routing
  // ---------------------------------------------------------------------------
  function parseHash() {
    const raw = window.location.hash.replace(/^#/, "") || "/";
    const [pathPart, queryPart] = raw.split("?");
    const params = new URLSearchParams(queryPart || "");
    const segments = pathPart.split("/").filter(Boolean);

    if (segments[0] === "project" && segments[1]) {
      return {
        view: "project",
        projectId: decodeURIComponent(segments[1]),
        docSlug: segments[2] ? decodeURIComponent(segments[2]) : null,
        section: params.get("section")
      };
    }
    return { view: "home", search: params.get("q") || "" };
  }

  function updateBreadcrumbs(items) {
    if (!items || items.length === 0) {
      breadcrumbEl.innerHTML = "";
      return;
    }
    breadcrumbEl.innerHTML = items
      .map((item, idx) => {
        const isLast = idx === items.length - 1;
        const sep = `<span class="crumb-sep">/</span>`;
        if (isLast) {
          return `${sep}<span class="crumb-current">${escapeHtml(item.label)}</span>`;
        }
        return `${sep}<a href="${item.href}">${escapeHtml(item.label)}</a>`;
      })
      .join("");
  }

  // ---------------------------------------------------------------------------
  // Kezdőlap – Projekt katalógus
  // ---------------------------------------------------------------------------
  function renderHome() {
    mobileNavBtn.hidden = true;
    updateBreadcrumbs([]);
    document.title = `${catalog.siteTitle} – DIY elektronikai és 3D nyomtatott projektek`;

    const projectsHtml = catalog.projects
      .map((p) => {
        const specsHtml = (p.highlights || [])
          .map(
            (h) => `
            <div class="spec-item">
              <dt>${escapeHtml(h.label)}</dt>
              <dd>${escapeHtml(h.value)}</dd>
            </div>`
          )
          .join("");

        const mainHref = p.standaloneUrl ? p.standaloneUrl : `#/project/${p.id}/overview`;
        const actionsHtml = p.actions
          ? p.actions
              .map(
                (a) => `
                <a class="btn ${a.primary ? "btn-primary" : "btn-secondary"}" href="${escapeHtml(a.href)}">
                  ${escapeHtml(a.label)}
                </a>`
              )
              .join("")
          : `
                <a class="btn btn-primary" href="#/project/${p.id}/assembly" id="cta-start-tutorial">
                  Összeszerelés lépésről lépésre →
                </a>
                <a class="btn btn-secondary" href="#/project/${p.id}/diagrams" id="cta-view-diagrams">
                  Műszaki ábrák
                </a>
                <a class="btn btn-secondary" href="#/project/${p.id}/overview">
                  Áttekintés
                </a>`;

        return `
          <article class="project-card" data-project-search="${escapeHtml((p.title + " " + p.subtitle + " " + p.summary + " " + (p.tags || []).join(" ")).toLowerCase())}">
            <a class="project-card-media" href="${escapeHtml(mainHref)}" aria-label="${escapeHtml(p.title)} megnyitása">
              <img src="${p.heroImage}" alt="${escapeHtml(p.title)}" loading="eager">
            </a>
            <div class="project-card-body">
              <div>
                <div class="project-meta-row">
                  <span class="status-tag">${escapeHtml(p.status)}</span>
                  <span>${escapeHtml(p.difficulty)}</span>
                  <span>·</span>
                  <span>${escapeHtml(p.budget)}</span>
                  <span>·</span>
                  <span>${escapeHtml(p.buildTime)}</span>
                </div>
                <h3><a href="${escapeHtml(mainHref)}" style="color:inherit">${escapeHtml(p.title)}</a></h3>
                <p class="project-card-summary">${escapeHtml(p.summary)}</p>
                <dl class="project-specs">${specsHtml}</dl>
              </div>
              <div class="project-card-actions">
                ${actionsHtml}
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    // Gyors ugrópontok az első kiemelt projekt fejezeteire
    const primary = catalog.projects[0];
    const chaptersHtml = primary
      ? primary.docs
          .map(
            (d, i) => `
            <a class="chapter-tile" href="#/project/${primary.id}/${d.slug}">
              <div class="chapter-tile-top">
                <span>0${i + 1}</span>
                <span>${escapeHtml(d.readingTime || "")}</span>
              </div>
              <h4>${escapeHtml(d.shortTitle)}</h4>
              <p>${escapeHtml(d.description || "")}</p>
            </a>
          `
          )
          .join("")
      : "";

    appEl.innerHTML = `
      <div class="home-container">
        <section class="home-hero">
          <p class="home-kicker">DIY Hardver &amp; 3D Nyomtatás Műhely</p>
          <h1>Elektronikai projektek, érthetően dokumentálva.</h1>
          <p>
            Nyílt forráskódú, otthon is megépíthető projektek komplett alkatrészlistával,
            interaktív bekötési rajzokkal, paraméteres OpenSCAD 3D modellekkel és kezdőknek
            is követhető építési útmutatókkal.
          </p>
        </section>

        <section aria-labelledby="projects-heading">
          <div class="section-bar">
            <h2 id="projects-heading">Projektek (${catalog.projects.length})</h2>
            <input
              type="search"
              id="project-search"
              class="search-input"
              placeholder="Keresés projektek között…"
              aria-label="Keresés projektek között"
            >
          </div>
          <div class="project-grid" id="project-grid">
            ${projectsHtml}
          </div>
        </section>

        ${
          primary
            ? `
          <section class="project-chapters-strip" aria-labelledby="chapters-heading">
            <div class="section-bar">
              <h2 id="chapters-heading">Gyors elérés · ${escapeHtml(primary.shortTitle)}</h2>
            </div>
            <div class="chapters-grid">${chaptersHtml}</div>
          </section>
        `
            : ""
        }
      </div>
    `;

    const searchInput = document.getElementById("project-search");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        const q = searchInput.value.trim().toLowerCase();
        document.querySelectorAll("#project-grid .project-card").forEach((card) => {
          const hay = card.getAttribute("data-project-search") || "";
          card.style.display = !q || hay.includes(q) ? "" : "none";
        });
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Diagram kártya renderelés + interaktív ESP32 pinout bekötés
  // ---------------------------------------------------------------------------
  function renderDiagramCard(diagramId) {
    const diag = window.ELECTRONICS_DIAGRAMS && window.ELECTRONICS_DIAGRAMS[diagramId];
    if (!diag) return "";
    const group = diag.group || "all";
    return `
      <section class="diagram-card" id="diagram-${diag.id}" data-diagram-group="${escapeHtml(group)}">
        <div class="diagram-card-head">
          <h3>${escapeHtml(diag.title)}</h3>
          <span class="diagram-cat">${escapeHtml(diag.category)}</span>
        </div>
        <div class="diagram-card-stage">
          ${diag.render()}
        </div>
        <p class="diagram-card-caption">${escapeHtml(diag.caption)}</p>
      </section>
    `;
  }

  function wireInteractiveDiagrams(container) {
    const pinoutWrappers = container.querySelectorAll("[data-interactive-pinout]");
    const pinData = window.ELECTRONICS_DIAGRAMS && window.ELECTRONICS_DIAGRAMS["esp32-pinout"]?.pins;

    if (pinData) {
      pinoutWrappers.forEach((wrap) => {
        const tagEl = wrap.querySelector(".pin-inspector-tag");
        const textEl = wrap.querySelector(".pin-inspector-text");
        const items = wrap.querySelectorAll(".pin-item");

        function selectPin(el) {
          const idx = Number(el.getAttribute("data-pin-idx"));
          const p = pinData[idx];
          if (!p) return;
          items.forEach((i) => i.classList.remove("selected"));
          el.classList.add("selected");
          tagEl.textContent = `${p.gpio} · ${p.label}`;
          textEl.textContent = p.detail;
        }

        items.forEach((el) => {
          el.addEventListener("click", () => selectPin(el));
          el.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              selectPin(el);
            }
          });
        });
      });
    }

    if (typeof window.initAllInteractiveDiagrams === "function") {
      window.initAllInteractiveDiagrams(container);
    }
  }

  // ---------------------------------------------------------------------------
  // Markdown elő- és utófeldolgozás
  // ---------------------------------------------------------------------------
  function transformGithubAlerts(html) {
    const labels = {
      CAUTION: { cls: "callout-caution", title: "Biztonsági figyelmeztetés" },
      WARNING: { cls: "callout-important", title: "Figyelmeztetés" },
      IMPORTANT: { cls: "callout-important", title: "Fontos" },
      TIP: { cls: "callout-tip", title: "Tipp" },
      NOTE: { cls: "callout-note", title: "Megjegyzés" }
    };
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div>${html}</div>`, "text/html");
    const root = doc.body.firstChild;

    root.querySelectorAll("blockquote").forEach((bq) => {
      const firstP = bq.querySelector("p");
      if (!firstP) return;
      const m = firstP.innerHTML.match(/^\s*\[!(CAUTION|WARNING|IMPORTANT|TIP|NOTE)\]\s*(?:<br\s*\/?>|\n)?([\s\S]*)$/i);
      if (!m) return;
      const key = m[1].toUpperCase();
      const meta = labels[key] || labels.NOTE;
      firstP.innerHTML = m[2].trim();
      if (!firstP.innerHTML) firstP.remove();

      const callout = doc.createElement("div");
      callout.className = `callout ${meta.cls}`;
      const titleEl = doc.createElement("p");
      titleEl.className = "callout-title";
      titleEl.textContent = meta.title;
      callout.appendChild(titleEl);
      while (bq.firstChild) callout.appendChild(bq.firstChild);
      bq.replaceWith(callout);
    });

    return root.innerHTML;
  }

  async function enhanceProse(proseEl, project, docItem) {
    // 1. Heading slug IDs + TOC gyűjtése
    const usedIds = new Set();
    const tocItems = [];
    proseEl.querySelectorAll("h2, h3").forEach((h) => {
      let id = slugify(h.textContent);
      if (!id) id = "szakasz";
      let unique = id;
      let n = 2;
      while (usedIds.has(unique)) unique = `${id}-${n++}`;
      usedIds.add(unique);
      h.id = unique;
      tocItems.push({
        id: unique,
        text: h.textContent.trim(),
        level: h.tagName === "H3" ? 3 : 2
      });
    });

    // 2. Táblázatok reszponzív görgethető keretbe tétele
    proseEl.querySelectorAll("table").forEach((tbl) => {
      const wrap = document.createElement("div");
      wrap.className = "table-wrap";
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    });

    // 3. Kódblokkok: Mermaid vs sima kód (másolás gombbal)
    const mermaidJobs = [];
    let mermaidCounter = 0;

    proseEl.querySelectorAll("pre").forEach((pre) => {
      const code = pre.querySelector("code");
      const cls = code ? code.className : "";
      if (cls.includes("language-mermaid")) {
        const rawGraph = code.textContent;
        const holder = document.createElement("div");
        holder.className = "mermaid-card";
        const renderId = `mmd-${Date.now()}-${mermaidCounter++}`;
        holder.innerHTML = `<div class="spinner" style="margin:12px auto"></div>`;
        pre.replaceWith(holder);
        mermaidJobs.push({ holder, rawGraph, renderId });
      } else {
        const wrap = document.createElement("div");
        wrap.className = "code-block-wrap";
        pre.parentNode.insertBefore(wrap, pre);
        wrap.appendChild(pre);

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "copy-btn";
        copyBtn.textContent = "Másolás";
        copyBtn.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(code ? code.textContent : pre.textContent);
            copyBtn.textContent = "Másolva ✓";
            setTimeout(() => (copyBtn.textContent = "Másolás"), 1600);
          } catch (_) {
            copyBtn.textContent = "Hiba";
          }
        });
        wrap.appendChild(copyBtn);
      }
    });

    // 4. Interaktív, elmentett checklist pipák (localStorage)
    const checklistKey = `electronics_checks_${project.id}_${docItem.slug}`;
    let savedChecks = {};
    try {
      savedChecks = JSON.parse(localStorage.getItem(checklistKey) || "{}");
    } catch (_) {}

    proseEl.querySelectorAll('li input[type="checkbox"]').forEach((cb, idx) => {
      const li = cb.closest("li");
      if (!li) return;
      li.classList.add("task-item");
      cb.disabled = false;
      const key = `item_${idx}`;
      if (savedChecks[key]) {
        cb.checked = true;
        li.classList.add("checked");
      }
      cb.addEventListener("change", () => {
        li.classList.toggle("checked", cb.checked);
        savedChecks[key] = cb.checked;
        try {
          localStorage.setItem(checklistKey, JSON.stringify(savedChecks));
        } catch (_) {}
      });
    });

    // 5. Belső relatív linkek átírása SPA útvonalakra vagy GitHub fájlokra
    const githubBlobBase = `https://github.com/${catalog.githubRepo}/blob/${catalog.githubBranch}/`;
    const githubTreeBase = `https://github.com/${catalog.githubRepo}/tree/${catalog.githubBranch}/`;

    proseEl.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      if (!href || href.startsWith("http://") || href.startsWith("https://") || href.startsWith("mailto:")) {
        if (href && (href.startsWith("http://") || href.startsWith("https://"))) {
          a.target = "_blank";
          a.rel = "noopener";
        }
        return;
      }
      if (href.startsWith("#")) {
        const targetId = slugify(decodeURIComponent(href.slice(1)));
        a.setAttribute("href", `#/project/${project.id}/${docItem.slug}?section=${encodeURIComponent(targetId)}`);
        return;
      }

      const [filePart, anchorPart] = href.split("#");
      const resolved = resolveRelativePath(docItem.file, filePart);

      // Ellenőrizzük, hogy a hivatkozott fájl szerepel-e a projekt docs listájában
      const matchedDoc = project.docs.find((d) => d.file && d.file === resolved);
      if (matchedDoc) {
        let route = `#/project/${project.id}/${matchedDoc.slug}`;
        if (anchorPart) {
          route += `?section=${encodeURIComponent(slugify(decodeURIComponent(anchorPart)))}`;
        }
        a.setAttribute("href", route);
      } else {
        const isDir = filePart.endsWith("/");
        a.setAttribute("href", (isDir ? githubTreeBase : githubBlobBase) + resolved.replace(/\/$/, ""));
        a.target = "_blank";
        a.rel = "noopener";
      }
    });

    // 6. KaTeX matematikai képletek renderelése
    if (window.renderMathInElement) {
      window.renderMathInElement(proseEl, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false }
        ],
        throwOnError: false
      });
    }

    // 7. Mermaid ábrák aszinkron renderelése
    if (window.mermaid && mermaidJobs.length > 0) {
      for (const job of mermaidJobs) {
        try {
          const { svg } = await window.mermaid.render(job.renderId, job.rawGraph);
          job.holder.innerHTML = svg;
        } catch (err) {
          job.holder.innerHTML = `<pre><code>${escapeHtml(job.rawGraph)}</code></pre>`;
        }
      }
    }

    return tocItems;
  }

  // ---------------------------------------------------------------------------
  // Projekt dokumentáció oldal
  // ---------------------------------------------------------------------------
  async function renderProjectDoc(project, docSlug, sectionTarget) {
    const docIdx = Math.max(
      0,
      project.docs.findIndex((d) => d.slug === docSlug)
    );
    const docItem = project.docs[docIdx] || project.docs[0];

    mobileNavBtn.hidden = false;
    updateBreadcrumbs([
      { label: project.shortTitle, href: `#/project/${project.id}/overview` },
      { label: docItem.shortTitle, href: `#/project/${project.id}/${docItem.slug}` }
    ]);
    document.title = `${docItem.shortTitle} – ${project.shortTitle} | ${catalog.siteTitle}`;

    const githubBase = `https://github.com/${catalog.githubRepo}`;
    const navItemsHtml = project.docs
      .map(
        (d, idx) => `
        <li>
          <a
            class="sidebar-link ${d.slug === docItem.slug ? "active" : ""}"
            href="#/project/${project.id}/${d.slug}"
          >
            <span>${escapeHtml(d.shortTitle)}</span>
            <span style="font-family:var(--font-mono);font-size:11px;opacity:.65">0${idx + 1}</span>
          </a>
        </li>
      `
      )
      .join("");

    const cadItemsHtml = (project.cadFiles || [])
      .map(
        (c) => `
        <li>
          <a class="sidebar-ext-link" href="${githubBase}/blob/${catalog.githubBranch}/${c.path}" target="_blank" rel="noopener" title="${escapeHtml(c.desc)}">
            <span>${escapeHtml(c.name)}</span>
            <span aria-hidden="true">↗</span>
          </a>
        </li>
      `
      )
      .join("");

    const fwItemsHtml = (project.firmwarePaths || [])
      .map(
        (f) => `
        <li>
          <a class="sidebar-ext-link" href="${githubBase}/tree/${catalog.githubBranch}/${f.path}" target="_blank" rel="noopener">
            <span>${escapeHtml(f.name)}</span>
            <span aria-hidden="true">↗</span>
          </a>
        </li>
      `
      )
      .join("");

    const prevDoc = docIdx > 0 ? project.docs[docIdx - 1] : null;
    const nextDoc = docIdx < project.docs.length - 1 ? project.docs[docIdx + 1] : null;

    const pagerHtml = `
      <nav class="doc-pager" aria-label="Fejezet léptetés">
        ${
          prevDoc
            ? `<a class="pager-card prev" href="#/project/${project.id}/${prevDoc.slug}">
                 <span class="pager-dir">← Előző fejezet</span>
                 <span class="pager-title">${escapeHtml(prevDoc.shortTitle)}</span>
               </a>`
            : `<div></div>`
        }
        ${
          nextDoc
            ? `<a class="pager-card next" href="#/project/${project.id}/${nextDoc.slug}">
                 <span class="pager-dir">Következő fejezet →</span>
                 <span class="pager-title">${escapeHtml(nextDoc.shortTitle)}</span>
               </a>`
            : `<div></div>`
        }
      </nav>
    `;

    appEl.innerHTML = `
      <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
      <div class="doc-shell">
        <aside class="doc-sidebar" aria-label="Projekt fejezetek">
          <a class="sidebar-back" href="#/">← Összes projekt</a>
          <h2 class="sidebar-project-title">${escapeHtml(project.shortTitle)}</h2>
          <p class="sidebar-project-sub">${escapeHtml(project.subtitle)}</p>

          <p class="sidebar-group-label">Dokumentáció &amp; Tutorial</p>
          <ul class="sidebar-nav">${navItemsHtml}</ul>

          <p class="sidebar-group-label">OpenSCAD 3D modellek</p>
          <ul class="sidebar-ext-list">${cadItemsHtml}</ul>

          <p class="sidebar-group-label">ESP32 Firmware</p>
          <ul class="sidebar-ext-list">${fwItemsHtml}</ul>
        </aside>

        <article class="doc-main">
          <div class="doc-header-banner">
            ${
              docItem.slug === "overview" && project.heroImage
                ? `<img class="doc-hero-thumb" src="${project.heroImage}" alt="${escapeHtml(project.title)}">`
                : ""
            }
            <div class="doc-eyebrow">
              <span>${escapeHtml(project.shortTitle)}</span>
              <span class="doc-eyebrow-sep">·</span>
              <span>${escapeHtml(docItem.readingTime || "")}</span>
              ${
                docItem.file
                  ? `<span class="doc-eyebrow-sep">·</span>
                     <a class="doc-source-link" href="${githubBase}/blob/${catalog.githubBranch}/${docItem.file}" target="_blank" rel="noopener">Forrás megtekintése GitHubon ↗</a>`
                  : ""
              }
            </div>
          </div>

          <div id="doc-content-mount">
            <div class="loading-shell" style="min-height:240px">
              <div class="spinner"></div>
              <p>Fejezet betöltése…</p>
            </div>
          </div>

          ${pagerHtml}
        </article>

        <aside class="doc-toc" id="doc-toc" aria-label="Tartalomjegyzék"></aside>
      </div>
    `;

    document.getElementById("sidebar-backdrop").addEventListener("click", () => setMobileSidebar(false));
    document.querySelectorAll(".doc-sidebar a").forEach((link) => {
      link.addEventListener("click", () => setMobileSidebar(false));
    });

    const mountEl = document.getElementById("doc-content-mount");
    const tocEl = document.getElementById("doc-toc");

    // A) Dedikált interaktív műszaki ábrák oldal
    if (docItem.type === "diagrams") {
      const ids = docItem.diagramIds || Object.keys(window.ELECTRONICS_DIAGRAMS || {});
      const cardsHtml = ids.map((id) => renderDiagramCard(id)).join("");
      mountEl.innerHTML = `
        <div class="prose" style="max-width:none">
          <h1>${escapeHtml(docItem.title)}</h1>
          <p style="max-width:72ch;color:var(--muted)">${escapeHtml(docItem.description)}</p>
          <div class="diagram-filter-bar" role="tablist" aria-label="Ábrák szűrése kategória szerint">
            <button type="button" class="step-pill active" data-diag-filter="all">Összes ábra (${ids.length})</button>
            <button type="button" class="step-pill" data-diag-filter="beginner">Kezdőknek &amp; Működés</button>
            <button type="button" class="step-pill" data-diag-filter="electronics">Elektronika &amp; Bekötés</button>
            <button type="button" class="step-pill" data-diag-filter="mechanics">Mechanika &amp; 3D</button>
          </div>
          <div class="diagrams-stack">${cardsHtml}</div>
        </div>
      `;
      wireInteractiveDiagrams(mountEl);

      mountEl.querySelectorAll("[data-diag-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const grp = btn.getAttribute("data-diag-filter");
          mountEl.querySelectorAll("[data-diag-filter]").forEach((b) => b.classList.toggle("active", b === btn));
          mountEl.querySelectorAll(".diagram-card").forEach((card) => {
            const cgrp = card.getAttribute("data-diagram-group");
            card.style.display = grp === "all" || cgrp === grp ? "" : "none";
          });
        });
      });

      const tocItems = ids
        .map((id) => window.ELECTRONICS_DIAGRAMS[id])
        .filter(Boolean)
        .map((d) => ({ id: `diagram-${d.id}`, text: d.title, level: 2 }));
      renderToc(tocEl, tocItems, project.id, docItem.slug);
      scrollToSection(sectionTarget);
      return;
    }

    // B) Élő Markdown fejezet betöltése a repóból
    try {
      let mdText = mdCache.get(docItem.file);
      if (mdText === undefined) {
        const res = await fetch(`./${docItem.file}`);
        if (!res.ok) throw new Error(`HTTP ${res.status} – nem található: ${docItem.file}`);
        mdText = await res.text();
        mdCache.set(docItem.file, mdText);
      }

      window.marked.setOptions({ gfm: true, breaks: false });
      const rawHtml = window.marked.parse(mdText);
      const alertHtml = transformGithubAlerts(rawHtml);

      const featuredIds = docItem.featuredDiagrams || [];
      const featuredHtml =
        featuredIds.length > 0
          ? `
            <section class="inline-diagrams-section" id="kapcsolodo-abrak">
              <h2>Kapcsolódó műszaki ábrák</h2>
              <p>A fejezethez tartozó vektoros ábrák (minden ábra egyben a <a href="#/project/${project.id}/diagrams">Interaktív ábrák</a> oldalon is elérhető).</p>
              <div class="diagrams-stack">
                ${featuredIds.map((id) => renderDiagramCard(id)).join("")}
              </div>
            </section>
          `
          : "";

      mountEl.innerHTML = `
        <div class="prose">${alertHtml}</div>
        ${featuredHtml}
      `;

      const proseEl = mountEl.querySelector(".prose");
      const tocItems = await enhanceProse(proseEl, project, docItem);

      // Szövegközi interaktív ábrák beillesztése pontosan a releváns fejezetekbe
      const inlineSpecs = docItem.inlineDiagrams || [];
      let injectedCount = 0;
      if (inlineSpecs.length > 0) {
        injectedCount = injectInlineDiagrams(proseEl, inlineSpecs);
      }

      if (featuredIds.length > 0) {
        tocItems.push({ id: "kapcsolodo-abrak", text: "Kapcsolódó műszaki ábrák", level: 2 });
      }
      if (featuredIds.length > 0 || injectedCount > 0) {
        wireInteractiveDiagrams(mountEl);
      }

      renderToc(tocEl, tocItems, project.id, docItem.slug);
      scrollToSection(sectionTarget);
    } catch (err) {
      mountEl.innerHTML = `
        <div class="error-box">
          <h3>Nem sikerült betölteni a dokumentumot</h3>
          <p>${escapeHtml(err.message)}</p>
          <p style="font-size:13.5px;color:var(--muted)">
            Helyi teszteléshez indíts HTTP szervert a repo gyökeréből (pl. <code>python3 -m http.server 8080</code>), mert a böngésző a <code>file://</code> protokollon tiltja a <code>fetch()</code> kéréseket.
          </p>
        </div>
      `;
    }
  }

  function injectInlineDiagrams(proseEl, inlineSpecs) {
    let count = 0;
    const headingLevel = (el) => {
      if (!el || !el.tagName) return 99;
      const m = el.tagName.match(/^H([1-6])$/);
      return m ? Number(m[1]) : 99;
    };

    for (const spec of inlineSpecs) {
      const cardHtml = renderDiagramCard(spec.diagramId);
      if (!cardHtml) continue;

      const heading = proseEl.querySelector(`#${CSS.escape(spec.section)}`);
      if (!heading) continue;

      const slot = document.createElement("div");
      slot.className = "inline-diagram-slot";
      slot.innerHTML = cardHtml;

      const hLvl = headingLevel(heading);
      if (spec.position === "after-intro") {
        // Beillesztés a fejezetcím + bevezető bekezdés(ek) után, az első alfejezet (H3/H2/HR) elé
        let cursor = heading.nextElementSibling;
        while (cursor && headingLevel(cursor) > hLvl + 1 && cursor.tagName !== "HR" && !cursor.classList.contains("inline-diagram-slot")) {
          cursor = cursor.nextElementSibling;
        }
        // Ha már van beillesztett ábra a bevezető végén, az után tegyük
        while (cursor && cursor.classList.contains("inline-diagram-slot")) {
          cursor = cursor.nextElementSibling;
        }
        if (cursor) proseEl.insertBefore(slot, cursor);
        else proseEl.appendChild(slot);
      } else {
        // Alapértelmezett ("end"): a szakasz végére, a következő azonos vagy magasabb szintű címsor (vagy az előtte lévő HR) elé
        let cursor = heading.nextElementSibling;
        while (cursor && headingLevel(cursor) > hLvl) {
          if (cursor.tagName === "HR" && cursor.nextElementSibling && headingLevel(cursor.nextElementSibling) <= hLvl) {
            break;
          }
          cursor = cursor.nextElementSibling;
        }
        if (cursor) proseEl.insertBefore(slot, cursor);
        else proseEl.appendChild(slot);
      }
      count++;
    }
    return count;
  }

  function renderToc(tocEl, items, projectId, docSlug) {
    if (tocObserver) {
      tocObserver.disconnect();
      tocObserver = null;
    }
    if (!items || items.length === 0) {
      tocEl.innerHTML = "";
      return;
    }
    tocEl.innerHTML = `
      <p class="toc-heading">Ezen az oldalon</p>
      <ul class="toc-list">
        ${items
          .map(
            (it) => `
          <li>
            <a class="toc-link lvl-${it.level}" data-toc-id="${it.id}" href="#/project/${projectId}/${docSlug}?section=${encodeURIComponent(it.id)}">
              ${escapeHtml(it.text)}
            </a>
          </li>
        `
          )
          .join("")}
      </ul>
    `;

    // Scroll-spy
    const linkMap = new Map();
    tocEl.querySelectorAll(".toc-link").forEach((a) => {
      linkMap.set(a.getAttribute("data-toc-id"), a);
    });

    tocObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            tocEl.querySelectorAll(".toc-link.active").forEach((el) => el.classList.remove("active"));
            const active = linkMap.get(entry.target.id);
            if (active) active.classList.add("active");
          }
        }
      },
      { rootMargin: "-80px 0px -70% 0px", threshold: 0 }
    );

    items.forEach((it) => {
      const target = document.getElementById(it.id);
      if (target) tocObserver.observe(target);
    });
  }

  function scrollToSection(sectionId) {
    if (!sectionId) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    requestAnimationFrame(() => {
      let target = document.getElementById(sectionId);
      if (!target) {
        // Rugalmas keresés, ha a Markdown anchor enyhén eltér (pl. ékezetek vagy számok miatt)
        const all = Array.from(document.querySelectorAll("[id]"));
        target = all.find((el) => el.id.includes(sectionId) || sectionId.includes(el.id));
      }
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Router belépési pont
  // ---------------------------------------------------------------------------
  async function renderCurrentRoute(forceRerender = false) {
    if (!catalog) return;
    const route = parseHash();
    const routeKey = `${route.view}:${route.projectId || ""}:${route.docSlug || ""}`;

    // Ha csak ugyanazon oldalon belüli szekcióra ugrunk, ne rendereljük újra az egész oldalt
    if (!forceRerender && routeKey === currentRouteKey && route.section) {
      scrollToSection(route.section);
      return;
    }
    currentRouteKey = routeKey;

    if (route.view === "project") {
      const project = catalog.projects.find((p) => p.id === route.projectId);
      if (project) {
        if (!route.section) {
          window.scrollTo({ top: 0, behavior: "instant" });
        }
        await renderProjectDoc(project, route.docSlug || project.docs[0].slug, route.section);
        return;
      }
    }
    renderHome();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // ---------------------------------------------------------------------------
  // Alkalmazás indítása
  // ---------------------------------------------------------------------------
  async function boot() {
    initMermaid();
    try {
      const res = await fetch("./site/projects.json");
      if (!res.ok) throw new Error(`Nem sikerült betölteni a projektlistát (HTTP ${res.status})`);
      catalog = await res.json();
      if (catalog.githubRepo && githubRepoLinkEl) {
        githubRepoLinkEl.href = `https://github.com/${catalog.githubRepo}`;
      }
      window.addEventListener("hashchange", () => renderCurrentRoute(false));
      await renderCurrentRoute(true);
    } catch (err) {
      appEl.innerHTML = `
        <div class="error-box">
          <h2>Indítási hiba</h2>
          <p>${escapeHtml(err.message)}</p>
        </div>
      `;
    }
  }

  boot();
})();
