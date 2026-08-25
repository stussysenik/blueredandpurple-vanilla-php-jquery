/**
 * BlueWorldAndRed — Store Application (Alpine.js component)
 *
 * Owns all reactive UI state for the store landing page: the generator
 * (prompt / style / status), the template catalog, iteration selection,
 * and the deploy/download modal.
 *
 * The generate round-trip is driven by HTMX (see store.html): the button
 * POSTs to /api/generate.php, which returns rendered iteration cards that
 * get swapped into #iterations-grid. This component listens to HTMX
 * lifecycle events to flip the generating/status state, and uses event
 * delegation for clicks on the server-rendered cards.
 *
 * jQuery stays in the stack for the scroll spy (natural fit there).
 */
window.storeApp = function () {
  "use strict";

  // ── Template Catalog (static data, rendered into #template-grid) ──
  const TEMPLATES = [
    {
      id: "saas-landing",
      name: "SaaS Landing",
      category: "B2B Software",
      description: "High-converting SaaS landing page with hero, features, pricing, and social proof.",
      gradient: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
      tags: ["SaaS", "Landing", "Pricing"],
    },
    {
      id: "agency-portfolio",
      name: "Agency Portfolio",
      category: "Creative Agency",
      description: "Showcase work with a bold portfolio grid, case studies, and team section.",
      gradient: "linear-gradient(135deg, #8b5cf6, #ef4444)",
      tags: ["Agency", "Portfolio", "Creative"],
    },
    {
      id: "dashboard-ui",
      name: "Dashboard UI",
      category: "Product",
      description: "Clean analytics dashboard with sidebar, metrics cards, charts, and data tables.",
      gradient: "linear-gradient(135deg, #10b981, #3b82f6)",
      tags: ["Dashboard", "Analytics", "B2B"],
    },
    {
      id: "ecommerce-storefront",
      name: "E-Commerce Storefront",
      category: "Retail",
      description: "Modern storefront with product grid, filters, cart, and checkout flow.",
      gradient: "linear-gradient(135deg, #f59e0b, #ef4444)",
      tags: ["E-Commerce", "Retail", "Store"],
    },
    {
      id: "launch-landing",
      name: "Product Launch",
      category: "Startup",
      description: "Pre-launch page with countdown, waitlist form, and feature teasers.",
      gradient: "linear-gradient(135deg, #ec4899, #8b5cf6)",
      tags: ["Startup", "Launch", "Waitlist"],
    },
    {
      id: "docs-site",
      name: "Documentation Site",
      category: "Developer Tools",
      description: "Technical docs with sidebar nav, code blocks, search, and dark mode.",
      gradient: "linear-gradient(135deg, #06b6d4, #3b82f6)",
      tags: ["Docs", "Developer", "Technical"],
    },
    {
      id: "fintech-landing",
      name: "FinTech Landing",
      category: "Finance",
      description: "Trust-building design for fintech products with security badges and compliance.",
      gradient: "linear-gradient(135deg, #059669, #0d9488)",
      tags: ["FinTech", "Trust", "Security"],
    },
    {
      id: "marketplace",
      name: "Marketplace Platform",
      category: "Platform",
      description: "Two-sided marketplace with vendor cards, ratings, and search.",
      gradient: "linear-gradient(135deg, #7c3aed, #3b82f6)",
      tags: ["Marketplace", "Platform", "B2B"],
    },
  ];

  return {
    // ── Reactive state ──
    style: "dark",
    styles: [
      { id: "dark", label: "Dark" },
      { id: "light", label: "Light" },
      { id: "gradient", label: "Gradient" },
      { id: "minimal", label: "Minimal" },
    ],
    prompt: "",
    count: 3,
    status: "Ready",
    statusColor: "var(--br-green)",
    generating: false,

    // Modal
    modalOpen: false,
    modalTitle: "",
    modalSubtitle: "",
    modalHtml: "",

    // ── Lifecycle ──
    init() {
      this.renderTemplates();
      this.bindHtmx();
      this.bindScrollSpy();
    },

    // ── HTMX generate round-trip status ──
    // The button in store.html carries hx-post/hx-target/hx-swap; we only
    // reflect its lifecycle into the status UI here.
    bindHtmx() {
      const onGen = (e) => {
        const d = e.detail;
        const path = (d.requestConfig && d.requestConfig.path) || d.path;
        return path === "/api/generate.php";
      };
      document.body.addEventListener("htmx:beforeRequest", (e) => {
        if (onGen(e)) {
          this.generating = true;
          this.status = "Generating...";
          this.statusColor = "var(--br-amber)";
        }
      });
      document.body.addEventListener("htmx:afterRequest", (e) => {
        if (onGen(e)) {
          this.generating = false;
          this.status = "Ready";
          this.statusColor = "var(--br-green)";
        }
      });
    },

    // ── Style selector ──
    setStyle(id) {
      this.style = id;
    },

    // ── Template catalog ──
    renderTemplates() {
      const grid = document.getElementById("template-grid");
      if (!grid) {
        return;
      }
      grid.innerHTML = TEMPLATES.map(
        (t) => `
        <div class="template-card card-lift br3 overflow-hidden pointer" data-id="${t.id}" style="background:var(--br-surface-2); border:1px solid var(--br-border);">
          <div class="pv4 tc" style="background:${t.gradient};">
            <span class="white fw7 f5">${t.name}</span>
          </div>
          <div class="p3">
            <span class="br-blue f7 fw6">${t.category}</span>
            <p class="br-muted f7 lh-copy mt2 mb3">${t.description}</p>
            <div class="flex flex-wrap gap1">
              ${t.tags
                .map(
                  (tag) =>
                    `<span class="ph2 pv1 br2 f7" style="background:rgba(59,130,246,0.08);color:var(--br-blue);font-size:11px;">${tag}</span>`
                )
                .join("")}
            </div>
          </div>
        </div>
      `
      ).join("");
    },

    // ── Iteration card interactions (event delegation on the grid) ──
    // Cards are server-rendered by HTMX, so we delegate from #iterations-grid.
    onGridClick(e) {
      const card = e.target.closest(".iteration-card");
      if (!card) {
        return;
      }

      const deployBtn = e.target.closest(".btn-deploy-card");
      const downloadBtn = e.target.closest(".btn-download-card");

      if (deployBtn) {
        e.stopPropagation();
        this.openModal(card);
        return;
      }
      if (downloadBtn) {
        e.stopPropagation();
        this.downloadCard(card);
        return;
      }
      this.openModal(card);
    },

    openModal(card) {
      this.modalTitle = card.dataset.title || "Iteration";
      this.modalSubtitle = card.dataset.subtitle || "";
      this.modalHtml = card.dataset.html || "";
      this.modalOpen = true;
    },

    openInStudio(card) {
      const html = card.dataset.html || "";
      const title = card.dataset.title || "iteration";
      const subtitle = card.dataset.subtitle || "";
      if (!html) {
        alert("No HTML content available for this iteration.");
        return;
      }
      const prompt = subtitle || title;
      const style = this.style || "dark";
      window.location.href = `index.html?generate=${encodeURIComponent(prompt)}&style=${style}`;
    },

    closeModal() {
      this.modalOpen = false;
    },

    downloadCard(card) {
      this.triggerDownload(card.dataset.title || "iteration", card.dataset.html || "");
    },

    deploySelected() {
      if (!this.modalHtml) {
        return;
      }
      alert(
        `Deploy "${this.modalTitle}" to Vercel edge.\n\nIn production this triggers:\n1. POST /api/deploy with HTML\n2. Vercel deployment\n3. Live URL returned`
      );
      this.closeModal();
    },

    openModalInStudio() {
      this.closeModal();
      const card = {
        dataset: {
          html: this.modalHtml,
          title: this.modalTitle,
          subtitle: this.modalSubtitle,
        },
      };
      this.openInStudio(card);
    },

    downloadSelected() {
      this.triggerDownload(this.modalTitle, this.modalHtml);
      this.closeModal();
    },

    triggerDownload(title, html) {
      if (!html) {
        return;
      }
      const blob = new Blob([html], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${title.replace(/\s+/g, "-").toLowerCase()}.html`;
      a.click();
      URL.revokeObjectURL(url);
    },

    // ── Scroll spy (jQuery) ──
    bindScrollSpy() {
      if (typeof jQuery === "undefined") {
        return;
      }
      const $ = jQuery;
      const $sections = $("section[id]");
      const $navLinks = $("nav a[href^='#']");
      $(window).on("scroll.store", function () {
        const scrollPos = $(window).scrollTop() + 120;
        let current = "";
        $sections.each(function () {
          const $s = $(this);
          if ($s.offset().top <= scrollPos) {
            current = $s.attr("id");
          }
        });
        $navLinks.removeClass("active");
        if (current) {
          $navLinks.filter(`[href="#${current}"]`).addClass("active");
        }
      });
    },
  };
};
