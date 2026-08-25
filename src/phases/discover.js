/**
 * BlueWorldAndRed - Design OS
 * Phase 1: Discover (Client Brief -> Project Spec Transformer)
 */
const DiscoverPhase = {
  currentSpec: null,

  init() {
    DiscoverPhase.bind();
  },

  synthesizeSpec(formData) {
    const brandName = formData.brandName || "Nexus Cloud";
    const industry = formData.industry || "Software & AI";
    const valueProp = formData.valueProp || "Autonomous workflow acceleration for high-growth teams";
    const ctaText = formData.ctaText || "Start Free 14-Day Trial";
    const theme = formData.theme || "dark";
    const tone = formData.tone || "essentialist";

    const spec = {
      id: "spec-" + Date.now().toString(36),
      timestamp: new Date().toISOString(),
      project: {
        brandName: brandName,
        industry: industry,
        valueProposition: valueProp,
        targetAudience: formData.targetAudience || "Developers, Founders, and Engineering Leaders",
        callToAction: ctaText,
        theme: theme,
        tone: tone,
      },
      contentArchitecture: [
        { section: "navigation", role: "brand-identity", title: brandName },
        { section: "hero", role: "conversion-hook", headline: `${brandName} — ${valueProp}`, cta: ctaText },
        { section: "features", role: "social-proof-and-pillars", count: 3 },
        { section: "lead-capture", role: "closing-call-to-action", cta: ctaText },
        { section: "footer", role: "legal-and-links" },
      ],
    };

    DiscoverPhase.currentSpec = spec;
    return spec;
  },

  renderSpecOutput(spec) {
    $("#spec-output-json").val(JSON.stringify(spec, null, 2));
    $("#spec-summary-badge").text(`Spec Generated: ${spec.project.brandName} (${spec.project.industry})`);
  },

  bind() {
    $("#btn-generate-spec").on("click", function () {
      const formData = {
        brandName: $("#brief-brand-name").val(),
        industry: $("#brief-industry").val(),
        valueProp: $("#brief-value-prop").val(),
        targetAudience: $("#brief-target").val(),
        ctaText: $("#brief-cta").val(),
        theme: $("#brief-theme").val(),
        tone: $("#brief-tone").val(),
      };

      const spec = DiscoverPhase.synthesizeSpec(formData);
      DiscoverPhase.renderSpecOutput(spec);
      App.toast("Project Spec synthesized from brief!", "success");
    });

    $("#btn-proceed-to-design").on("click", function () {
      if (!DiscoverPhase.currentSpec) {
        $("#btn-generate-spec").trigger("click");
      }
      if (typeof DesignPhase !== "undefined") {
        DesignPhase.synthesizeFromSpec(DiscoverPhase.currentSpec);
        App.switchPhaseStep("design");
      }
    });
  },
};
