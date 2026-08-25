// Essentialist Navigation
// View Transitions API for MPA cross-page animations

(function () {
  // ── Section offsets for smooth scrolling ──────────────
  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      return true;
    }
    return false;
  }

  // ── Navigate with View Transition ─────────────────────
  window.navigateTo = function (page) {
    // Map page names to section IDs or URLs
    const sectionMap = {
      studio: "view-studio",
      pipeline: "view-pipeline",
      components: "view-components",
      templates: "view-templates",
      tokens: "view-tokens",
      project: "view-project",
      home: "top",
    };

    const sectionId = sectionMap[page];

    // If we have a corresponding section on this page, scroll to it
    if (sectionId && document.getElementById(sectionId)) {
      if (document.startViewTransition) {
        document.startViewTransition(() => {
          scrollToSection(sectionId);
          updateActiveNav(page);
        });
      } else {
        scrollToSection(sectionId);
        updateActiveNav(page);
      }
      return;
    }

    // If we have a data-view attribute matching, switch view
    if (document.querySelector('[data-view="' + page + '"]')) {
      if (typeof App !== "undefined" && App.switchView) {
        App.switchView(page);
      }
      return;
    }

    // External pages — navigate directly
    const pageUrls = {
      store: "store.html",
      design: "index.html",
      home: "store.html",
    };

    if (pageUrls[page]) {
      if (document.startViewTransition) {
        document.startViewTransition(() => {
          window.location.href = pageUrls[page];
        });
      } else {
        window.location.href = pageUrls[page];
      }
      return;
    }

    // Final fallback: try section scroll
    if (scrollToSection(page)) {
      updateActiveNav(page);
    }
  };

  // ── Update active nav state ───────────────────────────
  function updateActiveNav(page) {
    document.querySelectorAll("[data-nav]").forEach((el) => {
      el.classList.remove("active");
      if (el.getAttribute("data-nav") === page) {
        el.classList.add("active");
      }
    });
  }

  // ── Active State Management ───────────────────────────
  document.querySelectorAll("[data-nav]").forEach((item) => {
    item.addEventListener("click", function () {
      document.querySelectorAll("[data-nav]").forEach((n) => n.classList.remove("active"));
      this.classList.add("active");
    });
  });

  // ── Device Switcher ───────────────────────────────────
  document.querySelectorAll("[data-device]").forEach((btn) => {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-device]").forEach((b) => b.classList.remove("active"));
      this.classList.add("active");
      // Update canvas frame if it exists
      const device = this.getAttribute("data-device");
      const frame = document.getElementById("canvas-frame");
      if (frame) {
        frame.classList.remove("device-desktop", "device-laptop", "device-tablet", "device-mobile");
        frame.classList.add("device-" + device);
      }
      // Update status viewport if it exists
      const statusViewport = document.getElementById("status-viewport");
      if (statusViewport) {
        const dims = {
          desktop: "1200px (Desktop)",
          laptop: "1024px (Laptop)",
          tablet: "768px (Tablet)",
          mobile: "375px (Mobile)",
        };
        statusViewport.textContent = dims[device] || "1200px";
      }
    });
  });

  // ── Sidebar item click ────────────────────────────────
  document.querySelectorAll(".sidebar-item").forEach((item) => {
    item.addEventListener("click", function () {
      document.querySelectorAll(".sidebar-item").forEach((i) => i.classList.remove("active"));
      this.classList.add("active");
    });
  });

  // ── Project card clicks ───────────────────────────────
  document.querySelectorAll(".card[onclick]").forEach((card) => {
    card.style.cursor = "pointer";
    card.addEventListener("click", function () {
      const onclick = this.getAttribute("onclick");
      const match = onclick && onclick.match(/navigateTo\(['"]([^'"]+)/);
      if (match) {
        window.navigateTo(match[1]);
      }
    });
  });

  // ── Button with data-nav click ────────────────────────
  document.querySelectorAll("button[data-nav], .btn[data-nav]").forEach((btn) => {
    btn.addEventListener("click", function () {
      const nav = this.getAttribute("data-nav");
      if (nav) {
        window.navigateTo(nav);
      }
    });
  });

  // ── Keyboard Shortcuts ────────────────────────────────
  document.addEventListener("keydown", (e) => {
    // Cmd/Ctrl + D: Toggle theme
    if ((e.metaKey || e.ctrlKey) && e.key === "d") {
      e.preventDefault();
      if (window.toggleTheme) {
        window.toggleTheme();
      }
    }
  });
})();
