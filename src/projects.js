/**
 * BlueWorldAndRed — Design OS
 * Projects Manager
 *
 * Handles CRUD for projects against /api/projects.php.
 * Integrates with Doc for load/save, and with the sidebar / project
 * list UI for browsing and reopening.
 *
 * A "project" wraps a Doc IR with metadata (name, description, source,
 * snapshots). The Projects module is the bridge between the in-memory
 * Doc model and persistent server-side storage.
 */
const Projects = {
  current: null, // { id, name, description, source, ... }
  cache: [], // lightweight listing cache

  // ── Lifecycle ──────────────────────────────────────────────
  init() {
    // Check URL for ?project=<id> (deep link from store "Open in Studio")
    const params = new URLSearchParams(window.location.search);
    const projectId = params.get("project");
    const generatePrompt = params.get("generate");
    const generateStyle = params.get("style") || "dark";

    if (projectId) {
      // Deep link: load specific project
      this.load(projectId).then(() => {
        this.renderSidebar();
      });
    } else if (generatePrompt) {
      // Deep link from store: create project from AI generation
      this.createFromGeneration(decodeURIComponent(generatePrompt), generateStyle);
    } else {
      // Normal load: render sidebar from cache, restore last project
      this.list().then(() => {
        this.renderSidebar();
        const lastId = localStorage.getItem("blueredandred_last_project");
        if (lastId) {
          this.load(lastId);
        }
      });
    }
  },

  // ── CRUD ────────────────────────────────────────────────────

  /** Fetch lightweight listing of all projects. */
  async list() {
    try {
      const res = await fetch("/api/projects.php");
      const data = await res.json();
      this.cache = data.projects || [];
      return this.cache;
    } catch (e) {
      console.warn("Projects.list failed:", e);
      this.cache = [];
      return [];
    }
  },

  /** Load a full project by ID and apply its doc to the editor. */
  async load(id) {
    try {
      const res = await fetch("/api/projects.php?id=" + encodeURIComponent(id));
      if (!res.ok) throw new Error("Project not found: " + id);
      const project = await res.json();
      this.current = project;
      if (project.doc && typeof Doc !== "undefined") {
        Doc.load(project.doc, true);
      }
      localStorage.setItem("blueredandred_last_project", id);
      this._updateTitle(project.name);
      if (typeof App !== "undefined" && App.toast) {
        App.toast(`Opened "${project.name}"`, "info");
      }
      return project;
    } catch (e) {
      console.warn("Projects.load failed:", e);
      if (typeof App !== "undefined" && App.toast) {
        App.toast("Could not open project", "error");
      }
      return null;
    }
  },

  /** Create a new blank project and open it. */
  async create(name, description) {
    name = name || "Untitled Project";
    description = description || "";
    try {
      const res = await fetch("/api/projects.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name,
          description: description,
          source: "manual",
          doc: _blankDoc(name),
        }),
      });
      const data = await res.json();
      if (data.ok) {
        this.current = data.project;
        if (data.project.doc && typeof Doc !== "undefined") {
          Doc.load(data.project.doc, true);
        }
        localStorage.setItem("blueredandred_last_project", data.id);
        this._updateTitle(data.project.name);
        await this.list();
        this.renderSidebar();
        if (typeof App !== "undefined" && App.toast) {
          App.toast(`Created "${data.project.name}"`, "success");
        }
        return data.project;
      }
    } catch (e) {
      console.warn("Projects.create failed:", e);
      if (typeof App !== "undefined" && App.toast) {
        App.toast("Could not create project", "error");
      }
    }
    return null;
  },

  /** Save current doc state to the current project. */
  async save() {
    if (!this.current) {
      // No project open — prompt to create one
      this.showNewProjectModal();
      return false;
    }
    if (typeof Doc === "undefined" || !Doc.current) {
      return false;
    }
    try {
      const res = await fetch("/api/projects.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: this.current.id,
          name: this.current.name,
          description: this.current.description || "",
          doc: Doc.current,
          source: this.current.source || "manual",
          generatedFrom: this.current.generatedFrom || null,
          snapshots: this.current.snapshots || [],
        }),
      });
      const data = await res.json();
      if (data.ok) {
        this.current = data.project;
        this._updateTitle(data.project.name);
        if (typeof App !== "undefined" && App.toast) {
          App.toast(`Saved "${data.project.name}"`, "success");
        }
        // Refresh sidebar
        await this.list();
        this.renderSidebar();
        return true;
      }
    } catch (e) {
      console.warn("Projects.save failed:", e);
      if (typeof App !== "undefined" && App.toast) {
        App.toast("Could not save project", "error");
      }
    }
    return false;
  },

  /** Save a snapshot (version checkpoint) of the current doc. */
  async snapshot(label) {
    if (!this.current || typeof Doc === "undefined" || !Doc.current) return false;
    label = label || "Snapshot " + new Date().toLocaleTimeString();
    try {
      const res = await fetch("/api/projects.php?id=" + encodeURIComponent(this.current.id), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: label,
          doc: Doc.current,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        this.current = data.project;
        if (typeof App !== "undefined" && App.toast) {
          App.toast(`Snapshot saved: ${label}`, "success");
        }
        return true;
      }
    } catch (e) {
      console.warn("Projects.snapshot failed:", e);
    }
    return false;
  },

  /** Restore a snapshot by index. */
  async restoreSnapshot(index) {
    if (!this.current || !this.current.snapshots) return;
    const snap = this.current.snapshots[index];
    if (!snap || !snap.doc) return;
    if (typeof Doc !== "undefined") {
      Doc.load(snap.doc, true);
      if (typeof App !== "undefined" && App.toast) {
        App.toast(`Restored: ${snap.label}`, "info");
      }
    }
  },

  /** Delete a project by ID. */
  async delete(id) {
    try {
      const res = await fetch("/api/projects.php?id=" + encodeURIComponent(id), {
        method: "DELETE",
      });
      if (res.ok) {
        if (this.current && this.current.id === id) {
          this.current = null;
        }
        await this.list();
        this.renderSidebar();
        if (typeof App !== "undefined" && App.toast) {
          App.toast("Project deleted", "info");
        }
        return true;
      }
    } catch (e) {
      console.warn("Projects.delete failed:", e);
    }
    return false;
  },

  // ── Store → Studio bridge ───────────────────────────────────

  /** Create a new project from a generated iteration (store handoff). */
  async createFromGeneration(prompt, style) {
    // Generate the iteration client-side (reuse store logic pattern)
    const fallback = _generateFallback(prompt, style, 1);
    const html = fallback[0] ? fallback[0].html : "";

    const name = _extractSubject(prompt) + " — Generated";
    try {
      const res = await fetch("/api/projects.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name,
          description: prompt,
          source: "generated",
          generatedFrom: { prompt, style, iterationHtml: html },
          doc: _htmlToDoc(html, name),
        }),
      });
      const data = await res.json();
      if (data.ok) {
        this.current = data.project;
        if (data.project.doc && typeof Doc !== "undefined") {
          Doc.load(data.project.doc, true);
        }
        localStorage.setItem("blueredandred_last_project", data.id);
        this._updateTitle(data.project.name);
        await this.list();
        this.renderSidebar();
        // Switch to studio view
        if (typeof App !== "undefined" && App.switchView) {
          App.switchView("studio");
        }
        if (typeof App !== "undefined" && App.toast) {
          App.toast("Generated and opened in Studio. Edit away.", "success");
        }
        // Clean URL
        history.replaceState({}, "", window.location.pathname);
      }
    } catch (e) {
      console.warn("Projects.createFromGeneration failed:", e);
      if (typeof App !== "undefined" && App.toast) {
        App.toast("Could not generate project", "error");
      }
    }
  },

  // ── UI ──────────────────────────────────────────────────────

  /** Render the sidebar project list from cache. */
  renderSidebar() {
    const $container = $("#project-list-container");
    if (!$container.length) return;

    if (!this.cache.length) {
      $container.html(
        '<div style="padding: 8px 12px; font-size: 12px; color: var(--text-mute);">No projects yet. Create one or generate from the store.</div>'
      );
      return;
    }

    const html = this.cache
      .map((p) => {
        const isActive = this.current && this.current.id === p.id;
        const time = p.updatedAt ? _relativeTime(p.updatedAt) : "";
        return `
        <div class="sidebar-item ${isActive ? "active" : ""}" data-project-id="${p.id}" style="cursor: pointer;">
          <span data-svg="layers"></span>
          <span style="flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${_esc(p.name)}</span>
          <span class="text-faint" style="font-size: 10px; margin-left: 4px;">${time}</span>
        </div>
      `;
      })
      .join("");

    $container.html(html);

    // Render icons
    $container.find("[data-svg]").each(function () {
      const name = $(this).data("svg");
      if (typeof svg === "function") {
        $(this).html(svg(name));
      }
    });

    // Bind clicks
    $container.find("[data-project-id]").on("click", (e) => {
      const id = $(e.currentTarget).data("project-id");
      if (id) this.load(id);
    });
  },

  /** Show the "New Project" modal. */
  showNewProjectModal() {
    const $modal = $("#modal-new-project");
    if ($modal.length) {
      $modal.show();
      $("#input-project-name").focus();
    }
  },

  /** Show the project browser overlay. */
  showProjectBrowser() {
    $("#project-browser-overlay").css("display", "flex");
    this.list().then(() => {
      const $browser = $("#project-browser");
      if (!$browser.length) return;
      const html = this.cache
        .map((p) => {
          const time = p.updatedAt ? _relativeTime(p.updatedAt) : "";
          const sourceLabel =
            p.source === "generated"
              ? '<span class="tag tag-accent">AI</span>'
              : p.source === "template"
                ? '<span class="tag">Template</span>'
                : "";
          return `
          <article class="card" data-project-id="${p.id}" style="cursor: pointer;">
            <div class="card-preview">
              <div style="width:60%;height:60%;border:1px solid var(--border-strong);border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;">
                <span data-svg="layers" style="color:var(--accent);width:28px;height:28px;"></span>
              </div>
            </div>
            <div class="card-body">
              <div class="card-title">${_esc(p.name)} ${sourceLabel}</div>
              <div class="card-meta">${time} · ${p.nodeCount} nodes${p.snapshotCount ? " · " + p.snapshotCount + " snapshots" : ""}</div>
            </div>
          </article>
        `;
        })
        .join("");

      const emptyHtml = `
        <div style="grid-column: 1/-1; text-align: center; padding: var(--space-8); color: var(--text-mute);">
          <p style="margin-bottom: var(--space-3);">No projects yet.</p>
          <button class="btn btn-primary" onclick="Projects.showNewProjectModal();">
            <span data-svg="add"></span> Create Your First Project
          </button>
          <p style="margin-top: var(--space-3); font-size: var(--font-size-sm);">Or <a href="store.html">generate one from the store</a>.</p>
        </div>
      `;

      $browser.html(html || emptyHtml);

      // Render icons
      $browser.find("[data-svg]").each(function () {
        const name = $(this).data("svg");
        if (typeof svg === "function") $(this).html(svg(name));
      });

      // Bind clicks
      $browser.find("[data-project-id]").on("click", (e) => {
        const id = $(e.currentTarget).data("project-id");
        if (id) {
          this.load(id);
          $("#project-browser-overlay").hide();
        }
      });
    });
  },

  _updateTitle(name) {
    const $title = $("#current-project-name");
    if ($title.length) {
      $title.text(name || "Untitled");
    }
    document.title = name ? name + " — Essentialist" : "Essentialist — Design OS";
  },
};

// ── Internal helpers ──────────────────────────────────────────

function _blankDoc(name) {
  return {
    id: "page-" + Date.now().toString(36) + Math.random().toString(36).substr(2, 4),
    kind: "page",
    props: { title: name || "Untitled", theme: "light" },
    children: [],
  };
}

function _esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function _relativeTime(ts) {
  const diff = Math.floor(Date.now() / 1000) - ts;
  if (diff < 60) return "just now";
  if (diff < 3600) return Math.floor(diff / 60) + "m";
  if (diff < 86400) return Math.floor(diff / 3600) + "h";
  if (diff < 604800) return Math.floor(diff / 86400) + "d";
  return Math.floor(diff / 604800) + "w";
}

function _extractSubject(prompt) {
  const clean = prompt.replace(/[^a-zA-Z0-9\s]/g, "");
  const words = clean.split(/\s+/).filter((w) => w.length > 2);
  const stop = [
    "a", "an", "the", "for", "to", "of", "and", "or", "with", "in", "on", "at", "by",
    "is", "are", "be", "that", "this", "your", "our", "my", "we", "you", "it", "its",
    "page", "site", "website", "landing", "build", "create", "make", "need", "want",
  ];
  const kept = words.filter((w) => !stop.includes(w.toLowerCase())).slice(0, 3);
  return kept.length ? kept.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") : "Project";
}

/**
 * Minimal HTML → Doc IR converter.
 *
 * Parses a generated HTML landing page into a flat section-based Doc IR.
 * This is a best-effort structural conversion — not pixel-perfect, but
 * gives the user editable blocks to refine in the canvas.
 */
function _htmlToDoc(html, name) {
  // Use the DOM parser for robust extraction
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const body = doc.body;
  if (!body) return _blankDoc(name);

  const pageId = "page-" + Date.now().toString(36);
  const children = [];
  let sectionCounter = 0;

  // Find top-level sections or divs
  const sections = body.querySelectorAll("section, header, footer, main > div, article");

  if (sections.length === 0) {
    // Fallback: treat body as one section
    const text = body.textContent.trim().slice(0, 200);
    children.push({
      id: "sec-body",
      kind: "section",
      props: { pad: "lg" },
      children: [
        {
          id: "txt-hero",
          kind: "text",
          props: { size: "xl", weight: "bold", align: "center" },
          text: name,
        },
        {
          id: "txt-body",
          kind: "text",
          props: { size: "md", color: "muted", align: "center" },
          text: text,
        },
      ],
    });
  } else {
    sections.forEach((sec) => {
      sectionCounter++;
      const secId = "sec-" + sectionCounter;
      const secChildren = [];

      // Extract headings
      sec.querySelectorAll("h1, h2, h3").forEach((h, i) => {
        const tag = h.tagName.toLowerCase();
        const size = tag === "h1" ? "xl" : tag === "h2" ? "lg" : "md";
        secChildren.push({
          id: secId + "-h" + i,
          kind: "text",
          props: { size: size, weight: "bold" },
          text: h.textContent.trim(),
        });
      });

      // Extract paragraphs (skip if they're inside a heading)
      sec.querySelectorAll("p").forEach((p, i) => {
        if (p.closest("h1, h2, h3")) return;
        const text = p.textContent.trim();
        if (text) {
          secChildren.push({
            id: secId + "-p" + i,
            kind: "text",
            props: { size: "sm", color: "muted" },
            text: text,
          });
        }
      });

      // Extract buttons / CTAs
      sec.querySelectorAll("a, button").forEach((b, i) => {
        if (b.closest("nav")) return; // skip nav links
        const text = b.textContent.trim();
        if (text && text.length < 50) {
          secChildren.push({
            id: secId + "-btn" + i,
            kind: "button",
            props: { variant: "primary", size: "md" },
            text: text,
          });
        }
      });

      // If section has direct text but no structured children, add it
      if (secChildren.length === 0) {
        const text = sec.textContent.trim().slice(0, 150);
        if (text) {
          secChildren.push({
            id: secId + "-txt",
            kind: "text",
            props: { size: "md" },
            text: text,
          });
        }
      }

      if (secChildren.length > 0) {
        children.push({
          id: secId,
          kind: "section",
          props: { pad: "lg" },
          children: secChildren,
        });
      }
    });
  }

  // Ensure at least one section
  if (children.length === 0) {
    children.push({
      id: "sec-empty",
      kind: "section",
      props: { pad: "lg" },
      children: [
        {
          id: "txt-empty",
          kind: "text",
          props: { size: "md" },
          text: "Start editing this project",
        },
      ],
    });
  }

  return {
    id: pageId,
    kind: "page",
    props: { title: name, theme: "dark" },
    children: children,
  };
}

/**
 * Client-side fallback generator (mirrors server logic in generate.php).
 * Used by createFromGeneration when we want instant results without a
 * round-trip to the server.
 */
function _generateFallback(prompt, style, count) {
  const subject = _extractSubject(prompt);
  const palette = _paletteFor(style);
  const iterations = [];

  const titleTemplates = [
    subject + ". Ship Fast.",
    "The Future is " + subject,
    subject + ", Solved.",
    "Built for " + subject,
  ];
  const subtitleTemplates = [
    "Production-grade frontend, generated on demand.",
    "Stop briefing agencies. Get multiple visual directions instantly.",
    "Your vision, engineered. Clean HTML, semantic CSS, zero bloat.",
  ];

  for (let i = 0; i < count; i++) {
    iterations.push({
      id: "gen-" + Date.now() + "-" + i,
      title: titleTemplates[i % titleTemplates.length],
      subtitle: subtitleTemplates[i % subtitleTemplates.length],
      html: "<!doctype html><html><head><title>" + titleTemplates[i % titleTemplates.length] + "</title></head><body><h1>" + titleTemplates[i % titleTemplates.length] + "</h1><p>" + subtitleTemplates[i % subtitleTemplates.length] + "</p></body></html>",
      style: style,
      timestamp: Date.now(),
    });
  }
  return iterations;
}

function _paletteFor(style) {
  const map = {
    dark: { bg: "#090a0f", surface: "#11131a", text: "#f1f5f9", muted: "#94a3b8", accent: "#3b82f6", border: "rgba(148,163,184,0.15)" },
    light: { bg: "#ffffff", surface: "#f8fafc", text: "#0f172a", muted: "#64748b", accent: "#3b82f6", border: "rgba(15,23,42,0.10)" },
    gradient: { bg: "#0f0a1e", surface: "#1a1030", text: "#f1f5f9", muted: "#a78bfa", accent: "#8b5cf6", border: "rgba(167,139,250,0.18)" },
    minimal: { bg: "#fafafa", surface: "#ffffff", text: "#18181b", muted: "#71717a", accent: "#18181b", border: "rgba(24,24,27,0.10)" },
  };
  return map[style] || map["dark"];
}
