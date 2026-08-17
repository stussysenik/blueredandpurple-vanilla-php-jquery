/**
 * BlueWorldAndRed - Design OS
 * Master Application Coordinator & Navigation View Router
 */
const App = {
  currentView: "studio",
  currentPhaseStep: "discover",

  init() {
    // 1. Initialize Document IR
    const stored = Doc.loadFromStorage();
    if (stored) {
      Doc.load(stored, true);
    } else if (typeof Templates !== "undefined" && Templates.projects && Templates.projects[0]) {
      Doc.load(Templates.projects[0].doc, true);
    }

    // 2. Initialize Subsystems
    Canvas.bind();
    Canvas.render(Doc.current);
    Controls.init();
    Inspector.init();

    if (typeof DiscoverPhase !== "undefined") DiscoverPhase.init();
    if (typeof DesignPhase !== "undefined") DesignPhase.init();
    if (typeof BuildPhase !== "undefined") BuildPhase.init();
    if (typeof ShipPhase !== "undefined") ShipPhase.init();

    // 3. Render Catalog Views
    App.renderComponentCatalog();
    App.renderTemplateCatalog();
    App.updateStats();

    // 4. Bind Global Navigation & Actions
    App.bindNavigation();
    App.bindKeyboardShortcuts();

    // 5. Render SVG icons
    App.renderIcons();

    // 6. Route check via URL query param
    const urlParams = new URLSearchParams(window.location.search);
    const viewParam = urlParams.get("view");
    if (viewParam && $(`#view-${viewParam}`).length) {
      App.switchView(viewParam);
    }

    App.toast("BlueWorldAndRed Design OS Ready", "info");
  },

  switchView(viewName) {
    App.currentView = viewName;
    $(".nav-tab").removeClass("active");
    $(`.nav-tab[data-view="${viewName}"]`).addClass("active");

    $(".view-container").removeClass("active");
    $(`#view-${viewName}`).addClass("active");

    if (viewName === "inspector") {
      Inspector.refresh();
    } else if (viewName === "pipeline") {
      if (App.currentPhaseStep === "build") BuildPhase.refresh();
      if (App.currentPhaseStep === "ship") ShipPhase.refresh();
    } else if (viewName === "handoff") {
      App.renderHandoffPreview();
    }

    $("#status-view-name").text(viewName.toUpperCase());
  },

  switchPhaseStep(stepName) {
    App.currentPhaseStep = stepName;
    $(".step-card").removeClass("active");
    $(`.step-card[data-step="${stepName}"]`).addClass("active");

    $(".phase-step-panel").hide();
    $(`#phase-panel-${stepName}`).fadeIn(150);

    if (stepName === "build" && typeof BuildPhase !== "undefined") {
      BuildPhase.refresh();
    }
    if (stepName === "ship" && typeof ShipPhase !== "undefined") {
      ShipPhase.refresh();
    }
  },

  renderComponentCatalog() {
    if (typeof Templates === "undefined" || !Templates.components) return;
    const html = Templates.components.map(c => `
      <div class="comp-card" data-comp-id="${c.id}">
        <div class="comp-preview">
          <div style="font-size:11px; color:var(--fg-muted); text-align:center;">
            <strong>${c.title}</strong><br>
            <span style="font-size:10px;">${c.category}</span>
          </div>
        </div>
        <div class="comp-info">
          <div class="comp-title">${c.title}</div>
          <div class="comp-desc">${c.description}</div>
        </div>
        <div class="comp-actions">
          <button class="btn-primary-sm btn-insert-comp" data-comp-id="${c.id}">+ Insert to Canvas</button>
        </div>
      </div>
    `).join("");

    $("#component-catalog-grid").html(html);

    $(".btn-insert-comp").on("click", function (e) {
      e.stopPropagation();
      const compId = $(this).data("comp-id");
      const comp = Templates.components.find(x => x.id === compId);
      if (comp) {
        const parentId = Canvas.selected || Doc.current.id;
        run("block:preset", parentId, comp.template);
        App.switchView("studio");
        App.toast(`Inserted ${comp.title} component!`, "success");
      }
    });
  },

  renderTemplateCatalog() {
    if (typeof Templates === "undefined" || !Templates.projects) return;
    const html = Templates.projects.map(p => `
      <div class="comp-card" data-project-id="${p.id}">
        <div class="comp-preview" style="background:var(--bg-surface-subtle)">
          <div style="font-size:12px; font-weight:700; color:var(--c-blue); text-align:center;">
            ${p.title}
          </div>
        </div>
        <div class="comp-info">
          <div class="comp-title">${p.title}</div>
          <div class="comp-desc">${p.description}</div>
        </div>
        <div class="comp-actions">
          <button class="btn-primary-sm btn-load-template" data-project-id="${p.id}">Load into Studio →</button>
        </div>
      </div>
    `).join("");

    $("#template-catalog-grid").html(html);

    $(".btn-load-template").on("click", function (e) {
      e.stopPropagation();
      const projId = $(this).data("project-id");
      const proj = Templates.projects.find(x => x.id === projId);
      if (proj) {
        Doc.load(proj.doc);
        App.switchView("studio");
        App.toast(`Loaded ${proj.title} template!`, "success");
      }
    });
  },

  renderHandoffPreview() {
    if (!Doc.current) return;
    const previewEl = fold(Doc.current);
    $("#handoff-preview-container").empty().append(previewEl);
  },

  updateStats() {
    if (!Doc.current) return;
    const count = _countNodes(Doc.current);
    const jsonStr = JSON.stringify(Doc.current);
    const sizeKb = (jsonStr.length / 1024).toFixed(1);

    $("#stat-node-count").text(`${count} nodes`);
    $("#stat-doc-size").text(`${sizeKb} KB`);
    $("#btn-undo").prop("disabled", Doc.pointer <= 0);
    $("#btn-redo").prop("disabled", Doc.pointer >= Doc.log.length - 1);
  },

  bindNavigation() {
    // Navigation bar tabs
    $(".nav-tab").on("click", function () {
      const view = $(this).data("view");
      App.switchView(view);
    });

    // Stepper navigation in pipeline
    $(".step-card").on("click", function () {
      const step = $(this).data("step");
      App.switchPhaseStep(step);
    });

    // Undo & Redo Header Buttons
    $("#btn-undo").on("click", function () {
      run("doc:undo");
      App.toast("Undo performed", "info");
    });

    $("#btn-redo").on("click", function () {
      run("doc:redo");
      App.toast("Redo performed", "info");
    });

    // Reset Project
    $("#btn-reset-doc").on("click", function () {
      if (confirm("Reset current document to flagship preset?")) {
        run("doc:reset");
        App.toast("Document reset to flagship template", "info");
      }
    });

    // Theme Switcher
    $("#btn-toggle-theme").on("click", function () {
      const isDark = document.documentElement.dataset.theme === "dark";
      if (isDark) {
        document.documentElement.removeAttribute("data-theme");
        localStorage.setItem("brp-theme", "light");
        App.toast("Light mode", "info");
      } else {
        document.documentElement.dataset.theme = "dark";
        localStorage.setItem("brp-theme", "dark");
        App.toast("Dark mode", "info");
      }
    });

    // Restore saved theme
    const savedTheme = localStorage.getItem("brp-theme");
    if (savedTheme) {
      document.documentElement.dataset.theme = savedTheme === "dark" ? "dark" : "";
      if (savedTheme !== "dark") document.documentElement.removeAttribute("data-theme");
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      document.documentElement.dataset.theme = "dark";
    }
  },

  bindKeyboardShortcuts() {
    $(document).on("keydown", function (e) {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.isContentEditable)) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          run("doc:redo");
          App.toast("Redo", "info");
        } else {
          run("doc:undo");
          App.toast("Undo", "info");
        }
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "e") {
        e.preventDefault();
        App.switchView("inspector");
      }
    });
  },

  renderIcons() {
    $("[data-svg]").each(function () {
      const name = $(this).data("svg");
      if (typeof svg === "function" && svg(name)) {
        $(this).html(svg(name));
      }
    });
  },

  toast(message, type = "info") {
    const $container = $("#toast-container");
    const $t = $(`<div class="toast ${type}">${message}</div>`);
    $container.append($t);
    setTimeout(() => {
      $t.fadeOut(200, function () { $(this).remove(); });
    }, 2400);
  }
};

function _countNodes(node) {
  if (!node) return 0;
  let count = 1;
  if (node.children) {
    for (const c of node.children) {
      count += _countNodes(c);
    }
  }
  return count;
}
