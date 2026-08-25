/**
 * BlueWorldAndRed - Design OS
 * Phase 2: Design (Project Spec -> Document IR Transform)
 */
const DesignPhase = {
  currentGeneratedDoc: null,

  init() {
    DesignPhase.bind();
  },

  synthesizeFromSpec(spec) {
    if (!spec || !spec.project) {
      spec = DiscoverPhase.synthesizeSpec({});
    }

    const p = spec.project;
    const docId = "page-" + p.brandName.toLowerCase().replace(/[^a-z0-9]/g, "-");

    const doc = {
      id: docId,
      kind: "page",
      props: {
        title: `${p.brandName} — ${p.valueProposition}`,
        theme: p.theme || "dark",
      },
      children: [
        // Nav
        {
          id: "sec-nav-" + Date.now(),
          kind: "section",
          props: { pad: "sm", align: "space-between", direction: "row" },
          children: [
            {
              id: "txt-nav-logo",
              kind: "text",
              props: { size: "md", weight: "bold", color: "primary" },
              text: `⚡ ${p.brandName}`,
            },
            {
              id: "txt-nav-menu",
              kind: "text",
              props: { size: "sm", color: "muted" },
              text: "Product  •  Solutions  •  Docs  •  Pricing",
            },
            {
              id: "btn-nav-act",
              kind: "button",
              props: { variant: "primary", size: "sm" },
              text: p.callToAction,
            },
          ],
        },
        // Hero
        {
          id: "sec-hero-" + Date.now(),
          kind: "section",
          props: { align: "center", pad: "xl" },
          children: [
            {
              id: "txt-hero-tag",
              kind: "text",
              props: { size: "sm", color: "accent", align: "center" },
              text: `✦ CRAFTED FOR ${p.targetAudience.toUpperCase()}`,
            },
            {
              id: "txt-hero-h1",
              kind: "text",
              props: { size: "xl", weight: "bold", align: "center" },
              text: p.valueProposition,
            },
            {
              id: "txt-hero-sub",
              kind: "text",
              props: { size: "md", color: "muted", align: "center" },
              text: `Discover the unmatched power of ${p.brandName}. Designed for rapid iteration and rock-solid production performance.`,
            },
            {
              id: "grid-hero-btns",
              kind: "grid",
              props: { cols: 2, gap: "sm" },
              children: [
                {
                  id: "btn-hero-main",
                  kind: "button",
                  props: { variant: "primary", size: "lg" },
                  text: `${p.callToAction} →`,
                },
                {
                  id: "btn-hero-demo",
                  kind: "button",
                  props: { variant: "secondary", size: "lg" },
                  text: "Book an Architecture Tour",
                },
              ],
            },
          ],
        },
        // Feature Grid
        {
          id: "sec-pillars-" + Date.now(),
          kind: "section",
          props: { pad: "lg" },
          children: [
            {
              id: "txt-pill-title",
              kind: "text",
              props: { size: "lg", weight: "bold", align: "center" },
              text: `Why Industry Leaders Choose ${p.brandName}`,
            },
            {
              id: "txt-pill-sub",
              kind: "text",
              props: { size: "sm", color: "muted", align: "center" },
              text: "Engineered from first principles with zero technical debt.",
            },
            {
              id: "grid-pillar-cards",
              kind: "grid",
              props: { cols: 3, gap: "md" },
              children: [
                {
                  id: "card-feat-1",
                  kind: "section",
                  props: { pad: "md", radius: "md" },
                  children: [
                    {
                      id: "txt-f1-h",
                      kind: "text",
                      props: { size: "md", weight: "bold" },
                      text: "⚡ Sub-millisecond Execution",
                    },
                    {
                      id: "txt-f1-p",
                      kind: "text",
                      props: { size: "sm", color: "muted" },
                      text: "Pristine execution pipeline that guarantees maximum throughput and minimal overhead.",
                    },
                  ],
                },
                {
                  id: "card-feat-2",
                  kind: "section",
                  props: { pad: "md", radius: "md" },
                  children: [
                    {
                      id: "txt-f2-h",
                      kind: "text",
                      props: { size: "md", weight: "bold" },
                      text: "🔒 Sovereign Determinism",
                    },
                    {
                      id: "txt-f2-p",
                      kind: "text",
                      props: { size: "sm", color: "muted" },
                      text: "Pure state functions and event-sourced auditing protect every data transformation.",
                    },
                  ],
                },
                {
                  id: "card-feat-3",
                  kind: "section",
                  props: { pad: "md", radius: "md" },
                  children: [
                    {
                      id: "txt-f3-h",
                      kind: "text",
                      props: { size: "md", weight: "bold" },
                      text: "🌐 Instant Global Delivery",
                    },
                    {
                      id: "txt-f3-p",
                      kind: "text",
                      props: { size: "sm", color: "muted" },
                      text: "Deploy straight to edge infrastructure worldwide in single-digit seconds.",
                    },
                  ],
                },
              ],
            },
          ],
        },
        // Closing CTA
        {
          id: "sec-closing-" + Date.now(),
          kind: "section",
          props: { align: "center", pad: "xl", radius: "lg" },
          children: [
            {
              id: "txt-close-h",
              kind: "text",
              props: { size: "lg", weight: "bold", align: "center" },
              text: `Transform Your Workflow with ${p.brandName}`,
            },
            {
              id: "txt-close-p",
              kind: "text",
              props: { size: "sm", color: "muted", align: "center" },
              text: "Join thousands of builders shipping at peak efficiency.",
            },
            {
              id: "btn-close-cta",
              kind: "button",
              props: { variant: "primary", size: "lg" },
              text: `${p.callToAction} →`,
            },
          ],
        },
        // Footer
        {
          id: "sec-foot-" + Date.now(),
          kind: "section",
          props: { align: "center", pad: "md" },
          children: [
            {
              id: "txt-foot-copy",
              kind: "text",
              props: { size: "sm", color: "muted" },
              text: `© 2026 ${p.brandName}. Powered by BlueWorldAndRed Design OS.`,
            },
          ],
        },
      ],
    };

    DesignPhase.currentGeneratedDoc = doc;
    $("#design-output-ir").val(JSON.stringify(doc, null, 2));
    return doc;
  },

  bind() {
    $("#btn-load-into-canvas").on("click", function () {
      if (!DesignPhase.currentGeneratedDoc) {
        DesignPhase.synthesizeFromSpec(DiscoverPhase.currentSpec);
      }
      Doc.load(DesignPhase.currentGeneratedDoc);
      App.switchView("studio");
      App.toast("Synthesized Design loaded into Visual Studio Canvas!", "success");
    });

    $("#btn-proceed-to-build").on("click", function () {
      if (!DesignPhase.currentGeneratedDoc) {
        DesignPhase.synthesizeFromSpec(DiscoverPhase.currentSpec);
      }
      Doc.load(DesignPhase.currentGeneratedDoc);
      App.switchPhaseStep("build");
    });
  },
};
