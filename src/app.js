/**
 * BlueWorldAndRed - Design OS
 * Master Application Coordinator & Navigation View Router
 */
const App = {
  currentView: "studio",
  currentPhaseStep: "discover",

  init() {
    // 1. Render SVG icons first (needed for all views)
    App.renderIcons();

    // 2. Initialize Document IR
    const stored = Doc.loadFromStorage();
    if (stored) {
      Doc.load(stored, true);
    } else if (typeof Templates !== "undefined" && Templates.projects && Templates.projects[0]) {
      Doc.load(Templates.projects[0].doc, true);
    }

    // 3. Initialize Subsystems (only if their containers exist)
    if ($("#canvas").length) {
      Canvas.bind();
      if (Doc.current) {
        Canvas.render(Doc.current);
      }
    }
    if ($("#palette-container").length || $("#layer-tree-container").length) {
      Controls.init();
    }
    if ($("#inspector-json-area").length) {
      Inspector.init();
    }

    // 4. Initialize Phases if present
    if (typeof DiscoverPhase !== "undefined") {
      DiscoverPhase.init();
    }
    if (typeof DesignPhase !== "undefined") {
      DesignPhase.init();
    }
    if (typeof BuildPhase !== "undefined") {
      BuildPhase.init();
    }
    if (typeof ShipPhase !== "undefined") {
      ShipPhase.init();
    }

    // 5. Render Catalog Views if containers exist
    if ($("#component-catalog-grid").length) {
      App.renderComponentCatalog();
    }
    if ($("#template-catalog-grid").length) {
      App.renderTemplateCatalog();
    }
    App.updateStats();

    // 6. Bind Global Navigation & Actions
    App.bindNavigation();
    App.bindKeyboardShortcuts();

    // 7. Route check via URL query param
    const urlParams = new URLSearchParams(window.location.search);
    const viewParam = urlParams.get("view");
    if (viewParam && $("#view-" + viewParam).length) {
      App.switchView(viewParam);
    }

    App.toast("Essentialist Design OS Ready", "info");
  },

  switchView(viewName) {
    App.currentView = viewName;

    // Update nav tabs (both .nav-tab and [data-nav])
    $(".nav-tab").removeClass("active");
    $(`.nav-tab[data-view="${viewName}"]`).addClass("active");
    $("[data-nav]").removeClass("active");
    $(`[data-nav="${viewName}"]`).addClass("active");

    // Show the target view container, hide others
    const $target = $("#view-" + viewName);
    if ($target.length) {
      $(".view-container").removeClass("active").hide();
      $target.addClass("active").show();
    }

    // Post-switch actions
    if (viewName === "inspector" && typeof Inspector !== "undefined") {
      Inspector.refresh();
    } else if (viewName === "pipeline") {
      if (typeof BuildPhase !== "undefined" && App.currentPhaseStep === "build") {
        BuildPhase.refresh();
      }
      if (typeof ShipPhase !== "undefined" && App.currentPhaseStep === "ship") {
        ShipPhase.refresh();
      }
    } else if (viewName === "handoff") {
      App.renderHandoffPreview();
    }

    const $statusView = $("#status-view-name");
    if ($statusView.length) {
      $statusView.text(viewName.charAt(0).toUpperCase() + viewName.slice(1));
    }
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
    if (typeof Templates === "undefined" || !Templates.components) {
      return;
    }
    const html = Templates.components
      .map(
        (c) => `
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
    `
      )
      .join("");

    $("#component-catalog-grid").html(html);

    $(".btn-insert-comp").on("click", function (e) {
      e.stopPropagation();
      const compId = $(this).data("comp-id");
      const comp = Templates.components.find((x) => x.id === compId);
      if (comp) {
        const parentId = Canvas.selected || Doc.current.id;
        run("block:preset", parentId, comp.template);
        App.switchView("studio");
        App.toast(`Inserted ${comp.title} component!`, "success");
      }
    });
  },

  renderTemplateCatalog() {
    if (typeof Templates === "undefined" || !Templates.projects) {
      return;
    }
    const html = Templates.projects
      .map(
        (p) => `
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
    `
      )
      .join("");

    $("#template-catalog-grid").html(html);

    $(".btn-load-template").on("click", function (e) {
      e.stopPropagation();
      const projId = $(this).data("project-id");
      const proj = Templates.projects.find((x) => x.id === projId);
      if (proj) {
        Doc.load(proj.doc);
        App.switchView("studio");
        App.toast(`Loaded ${proj.title} template!`, "success");
      }
    });
  },

  renderHandoffPreview() {
    if (!Doc.current) {
      return;
    }
    const previewEl = fold(Doc.current);
    $("#handoff-preview-container").empty().append(previewEl);
  },

  updateStats() {
    if (!Doc.current) {
      return;
    }
    const count = _countNodes(Doc.current);
    const jsonStr = JSON.stringify(Doc.current);
    const sizeKb = (jsonStr.length / 1024).toFixed(1);

    const $nodeCount = $("#stat-node-count");
    if ($nodeCount.length) {
      $nodeCount.text(count + " nodes");
    }

    const $docSize = $("#stat-doc-size");
    if ($docSize.length) {
      $docSize.text(sizeKb + " KB");
    }

    const $undoBtn = $("#btn-undo");
    if ($undoBtn.length) {
      $undoBtn.prop("disabled", Doc.pointer <= 0);
    }

    const $redoBtn = $("#btn-redo");
    if ($redoBtn.length) {
      $redoBtn.prop("disabled", Doc.pointer >= Doc.log.length - 1);
    }
  },

  bindNavigation() {
    // Navigation bar tabs (both [data-nav] and .nav-tab)
    $(document).on("click", ".nav-tab, [data-nav]", function () {
      const view = $(this).data("view") || $(this).data("nav");
      if (view) {
        App.switchView(view);
      }
    });

    // Stepper navigation in pipeline
    $(document).on("click", ".step-card", function () {
      const step = $(this).data("step");
      if (step) {
        App.switchPhaseStep(step);
      }
    });

    // Undo & Redo Header Buttons
    $(document).on("click", "#btn-undo", function () {
      run("doc:undo");
      App.toast("Undo performed", "info");
    });

    $(document).on("click", "#btn-redo", function () {
      run("doc:redo");
      App.toast("Redo performed", "info");
    });

    // Reset Project
    $(document).on("click", "#btn-reset-doc", function () {
      if (confirm("Reset current document to flagship preset?")) {
        run("doc:reset");
        App.toast("Document reset to flagship template", "info");
      }
    });

    // Theme Switcher (multiple possible triggers)
    $(document).on("click", "#btn-toggle-theme, [onclick*='toggleTheme']", function (e) {
      e.preventDefault();
      if (typeof toggleTheme === "function") {
        toggleTheme();
      }
    });

    // Deploy button
    $(document).on("click", ".btn-primary:has([data-svg='deploy'])", function () {
      App.toast("Deploy: connecting to Vercel...", "info");
    });
  },

  bindKeyboardShortcuts() {
    $(document).on("keydown", function (e) {
      if (
        e.target &&
        (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.isContentEditable)
      ) {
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
      const iconHtml = (typeof svg === "function" && svg(name)) || "";
      if (iconHtml) {
        $(this).html(iconHtml);
      }
    });
  },

  toast(message, type = "info") {
    const $container = $("#toast-container");
    if (!$container.length) {
      console.log("[toast]", message);
      return;
    }
    const colors = {
      info: "var(--accent)",
      success: "var(--green, #00A95C)",
      error: "var(--warning, #f59e0b)",
      warning: "var(--warning, #f59e0b)",
    };
    const icons = {
      info: "info",
      success: "check",
      error: "warning",
      warning: "warning",
    };
    const $t =
      $(`<div class="toast toast-${type}" style="background:var(--surface,#fff); border:1px solid var(--border,#e5e7eb); border-left:3px solid ${colors[type] || colors.info}; border-radius:var(--radius-sm,6px); padding:10px 16px; font-size:13px; color:var(--text,var(--ink,#16130F)); box-shadow:0 4px 12px rgba(0,0,0,0.08); display:flex; align-items:center; gap:8px; min-width:200px; max-width:360px;">
      <span data-svg="${icons[type] || "info"}" style="flex-shrink:0; width:16px; height:16px; color:${colors[type] || colors.info};"></span>
      <span>${message}</span>
    </div>`);
    $container.append($t);
    // Render icon inside toast
    $t.find("[data-svg]").each(function () {
      const name = $(this).data("svg");
      const iconHtml = (typeof svg === "function" && svg(name)) || "";
      if (iconHtml) {
        $(this).html(iconHtml);
      }
    });
    setTimeout(() => {
      $t.fadeOut(200, function () {
        $(this).remove();
      });
    }, 2400);
  },
};

function _countNodes(node) {
  if (!node) {
    return 0;
  }
  let count = 1;
  if (node.children) {
    for (const c of node.children) {
      count += _countNodes(c);
    }
  }
  return count;
}

// Auto-boot once the DOM is ready. Without this, App.init() is never triggered
// on a real page load (app.html loads this file but does not call init), so the
// canvas, panels, and all views would stay empty until something else invoked it.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => App.init());
} else {
  App.init();
}
