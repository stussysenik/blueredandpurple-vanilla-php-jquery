/**
 * BlueWorldAndRed - Design OS
 * Built-in Project Templates & Component Library Presets
 */
const Templates = {
  // Full Project Templates
  projects: [
    {
      id: "project-flagship",
      title: "BlueWorldAndRed OS",
      category: "Agency / OS",
      description:
        "Flagship landing page for the 24/7 digital design studio with dark-mode elegance and atomic speed.",
      doc: {
        id: "page-flagship",
        kind: "page",
        props: { title: "BlueWorldAndRed — Design OS", theme: "dark" },
        children: [
          {
            id: "sec-nav",
            kind: "section",
            props: { pad: "sm", align: "space-between", direction: "row" },
            children: [
              {
                id: "txt-logo",
                kind: "text",
                props: { size: "md", weight: "bold", color: "primary" },
                text: "⚡ BlueWorldAndRed",
              },
              {
                id: "txt-navlinks",
                kind: "text",
                props: { size: "sm", color: "muted" },
                text: "Manifesto  •  Capabilities  •  Showcase  •  Pricing",
              },
              {
                id: "btn-navcta",
                kind: "button",
                props: { variant: "primary", size: "sm" },
                text: "Launch OS",
              },
            ],
          },
          {
            id: "sec-hero",
            kind: "section",
            props: { align: "center", pad: "xl" },
            children: [
              {
                id: "txt-badge",
                kind: "text",
                props: { size: "sm", color: "accent", align: "center" },
                text: "✦ THE 24/7 DIGITAL DESIGN COMPANY IN YOUR POCKET",
              },
              {
                id: "txt-head",
                kind: "text",
                props: { size: "xl", weight: "bold", align: "center" },
                text: "Speed is the strategy.\nZero ceremony. Just shipping.",
              },
              {
                id: "txt-sub",
                kind: "text",
                props: { size: "md", color: "muted", align: "center" },
                text: "Deterministic architecture meets essentialist design. Build high-converting landing pages, SaaS frontends, and design systems at lightspeed.",
              },
              {
                id: "grid-cta",
                kind: "grid",
                props: { cols: 2, gap: "sm" },
                children: [
                  {
                    id: "btn-hero-pri",
                    kind: "button",
                    props: { variant: "primary", size: "lg" },
                    text: "Start a project →",
                  },
                  {
                    id: "btn-hero-sec",
                    kind: "button",
                    props: { variant: "secondary", size: "lg" },
                    text: "Explore Design System",
                  },
                ],
              },
            ],
          },
          {
            id: "sec-features",
            kind: "section",
            props: { pad: "lg" },
            children: [
              {
                id: "txt-feat-title",
                kind: "text",
                props: { size: "lg", weight: "bold", align: "center" },
                text: "Engineered for Extreme Velocity",
              },
              {
                id: "txt-feat-sub",
                kind: "text",
                props: { size: "sm", color: "muted", align: "center" },
                text: "A strict 7-primitive algebra renders anything with zero bundle overhead.",
              },
              {
                id: "grid-pillars",
                kind: "grid",
                props: { cols: 3, gap: "md" },
                children: [
                  {
                    id: "sec-p1",
                    kind: "section",
                    props: { pad: "md", radius: "md" },
                    children: [
                      {
                        id: "txt-p1-h",
                        kind: "text",
                        props: { size: "md", weight: "bold" },
                        text: "01 / Atomic Primitives",
                      },
                      {
                        id: "txt-p1-p",
                        kind: "text",
                        props: { size: "sm", color: "muted" },
                        text: "Only 7 structural node types. Infinite expressive composition without framework lock-in.",
                      },
                    ],
                  },
                  {
                    id: "sec-p2",
                    kind: "section",
                    props: { pad: "md", radius: "md" },
                    children: [
                      {
                        id: "txt-p2-h",
                        kind: "text",
                        props: { size: "md", weight: "bold" },
                        text: "02 / Deterministic IR",
                      },
                      {
                        id: "txt-p2-p",
                        kind: "text",
                        props: { size: "sm", color: "muted" },
                        text: "A single pure fold(node) function translates JSON directly to pristine DOM nodes in <16ms.",
                      },
                    ],
                  },
                  {
                    id: "sec-p3",
                    kind: "section",
                    props: { pad: "md", radius: "md" },
                    children: [
                      {
                        id: "txt-p3-h",
                        kind: "text",
                        props: { size: "md", weight: "bold" },
                        text: "03 / 4-Phase Factory",
                      },
                      {
                        id: "txt-p3-p",
                        kind: "text",
                        props: { size: "sm", color: "muted" },
                        text: "From initial client brief to live Vercel production deployment in one unified flow.",
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: "sec-cta",
            kind: "section",
            props: { align: "center", pad: "xl", radius: "lg" },
            children: [
              {
                id: "txt-cta-h",
                kind: "text",
                props: { size: "lg", weight: "bold", align: "center" },
                text: "Ready to ship your next digital experience?",
              },
              {
                id: "txt-cta-p",
                kind: "text",
                props: { size: "sm", color: "muted", align: "center" },
                text: "Deploy instantly to Vercel with clean semantic HTML & CSS.",
              },
              {
                id: "btn-cta-act",
                kind: "button",
                props: { variant: "primary", size: "lg" },
                text: "Claim Instant Preview →",
              },
            ],
          },
          {
            id: "sec-footer",
            kind: "section",
            props: { align: "center", pad: "md" },
            children: [
              {
                id: "txt-copy",
                kind: "text",
                props: { size: "sm", color: "muted" },
                text: "© 2026 BlueWorldAndRed. Crafted with discipline. All rights reserved.",
              },
            ],
          },
        ],
      },
    },
    {
      id: "project-saas",
      title: "HyperScale AI Platform",
      category: "SaaS & Product",
      description:
        "Modern enterprise AI analytics dashboard landing with metric highlights and conversion forms.",
      doc: {
        id: "page-saas",
        kind: "page",
        props: { title: "HyperScale AI — Autonomous Intelligence", theme: "dark" },
        children: [
          {
            id: "sec-saas-hero",
            kind: "section",
            props: { align: "center", pad: "xl" },
            children: [
              {
                id: "txt-s1",
                kind: "text",
                props: { size: "sm", color: "primary", align: "center" },
                text: "NEXT GENERATION AGENTIC COMPUTE",
              },
              {
                id: "txt-s2",
                kind: "text",
                props: { size: "xl", weight: "bold", align: "center" },
                text: "Scale from Zero to Millions of Transactions.",
              },
              {
                id: "txt-s3",
                kind: "text",
                props: { size: "md", color: "muted", align: "center" },
                text: "Automate complex agent workflows with sub-millisecond deterministic orchestration.",
              },
              {
                id: "btn-s-cta",
                kind: "button",
                props: { variant: "primary", size: "lg" },
                text: "Start 14-Day Free Trial",
              },
            ],
          },
          {
            id: "sec-saas-stats",
            kind: "section",
            props: { pad: "lg" },
            children: [
              {
                id: "grid-metrics",
                kind: "grid",
                props: { cols: 4, gap: "md" },
                children: [
                  {
                    id: "txt-m1",
                    kind: "text",
                    props: { size: "lg", weight: "bold", align: "center" },
                    text: "99.999%\nUptime",
                  },
                  {
                    id: "txt-m2",
                    kind: "text",
                    props: { size: "lg", weight: "bold", align: "center" },
                    text: "< 5ms\nLatency",
                  },
                  {
                    id: "txt-m3",
                    kind: "text",
                    props: { size: "lg", weight: "bold", align: "center" },
                    text: "100k+\nAgents Deployed",
                  },
                  {
                    id: "txt-m4",
                    kind: "text",
                    props: { size: "lg", weight: "bold", align: "center" },
                    text: "Zero\nCold Starts",
                  },
                ],
              },
            ],
          },
        ],
      },
    },
    {
      id: "project-portfolio",
      title: "Artisan Studio Portfolio",
      category: "Portfolio / Agency",
      description: "Clean showcase for creative technologists, art directors, and design engineers.",
      doc: {
        id: "page-portfolio",
        kind: "page",
        props: { title: "Artisan Design Studio", theme: "light" },
        children: [
          {
            id: "sec-port-hero",
            kind: "section",
            props: { pad: "xl", align: "left" },
            children: [
              {
                id: "txt-p-intro",
                kind: "text",
                props: { size: "sm", color: "muted" },
                text: "PARIS • TOKYO • SAN FRANCISCO",
              },
              {
                id: "txt-p-head",
                kind: "text",
                props: { size: "xl", weight: "bold" },
                text: "We craft digital artifacts that endure.",
              },
              {
                id: "txt-p-sub",
                kind: "text",
                props: { size: "md", color: "muted" },
                text: "Specialized in high-craft interface engineering, visual identities, and interactive web architecture.",
              },
              {
                id: "btn-p-contact",
                kind: "button",
                props: { variant: "primary", size: "md" },
                text: "Inquire for Q3 Projects",
              },
            ],
          },
        ],
      },
    },
  ],

  // Modular Component Library
  components: [
    {
      id: "comp-hero-split",
      title: "Split Hero Section",
      category: "Heroes",
      description: "Two-column hero with headline, description, CTA button, and feature showcase.",
      template: {
        id: "sec-hero-split-" + Date.now(),
        kind: "section",
        props: { pad: "xl" },
        children: [
          {
            id: "grid-split-" + Date.now(),
            kind: "grid",
            props: { cols: 2, gap: "lg" },
            children: [
              {
                id: "sec-col1-" + Date.now(),
                kind: "section",
                props: { pad: "none" },
                children: [
                  {
                    id: "t1-" + Date.now(),
                    kind: "text",
                    props: { size: "xl", weight: "bold" },
                    text: "Transform Your Workflow in Seconds",
                  },
                  {
                    id: "t2-" + Date.now(),
                    kind: "text",
                    props: { size: "md", color: "muted" },
                    text: "Empower your creative team with deterministic design systems and instant compilation.",
                  },
                  {
                    id: "b1-" + Date.now(),
                    kind: "button",
                    props: { variant: "primary", size: "lg" },
                    text: "Get Started Free →",
                  },
                ],
              },
              {
                id: "sec-col2-" + Date.now(),
                kind: "section",
                props: { pad: "md", radius: "md" },
                children: [
                  {
                    id: "t3-" + Date.now(),
                    kind: "text",
                    props: { size: "lg", weight: "semibold" },
                    text: "⚡ Realtime Performance",
                  },
                  {
                    id: "t4-" + Date.now(),
                    kind: "text",
                    props: { size: "sm", color: "muted" },
                    text: "Sub-millisecond updates with append-only event sourcing and zero re-render lag.",
                  },
                ],
              },
            ],
          },
        ],
      },
    },
    {
      id: "comp-pricing-grid",
      title: "3-Tier Pricing Matrix",
      category: "Pricing",
      description: "Starter, Pro, and Enterprise pricing comparison cards.",
      template: {
        id: "sec-pricing-" + Date.now(),
        kind: "section",
        props: { pad: "xl", align: "center" },
        children: [
          {
            id: "txt-price-h",
            kind: "text",
            props: { size: "lg", weight: "bold", align: "center" },
            text: "Transparent, Predictable Pricing",
          },
          {
            id: "txt-price-sub",
            kind: "text",
            props: { size: "sm", color: "muted", align: "center" },
            text: "No hidden fees. Scale as your team delivers.",
          },
          {
            id: "grid-tiers-" + Date.now(),
            kind: "grid",
            props: { cols: 3, gap: "md" },
            children: [
              {
                id: "card-t1",
                kind: "section",
                props: { pad: "md", radius: "md" },
                children: [
                  { id: "pt1-name", kind: "text", props: { size: "md", weight: "bold" }, text: "Starter" },
                  {
                    id: "pt1-cost",
                    kind: "text",
                    props: { size: "xl", weight: "bold", color: "primary" },
                    text: "$29/mo",
                  },
                  {
                    id: "pt1-desc",
                    kind: "text",
                    props: { size: "sm", color: "muted" },
                    text: "Ideal for solo builders and indie hackers shipping up to 5 projects.",
                  },
                  {
                    id: "pt1-btn",
                    kind: "button",
                    props: { variant: "secondary", size: "md" },
                    text: "Choose Starter",
                  },
                ],
              },
              {
                id: "card-t2",
                kind: "section",
                props: { pad: "md", radius: "md" },
                children: [
                  {
                    id: "pt2-name",
                    kind: "text",
                    props: { size: "md", weight: "bold" },
                    text: "Pro Studio (Popular)",
                  },
                  {
                    id: "pt2-cost",
                    kind: "text",
                    props: { size: "xl", weight: "bold", color: "accent" },
                    text: "$79/mo",
                  },
                  {
                    id: "pt2-desc",
                    kind: "text",
                    props: { size: "sm", color: "muted" },
                    text: "Unlimited projects, 4-phase factory pipelines, custom tokens, and team sharing.",
                  },
                  {
                    id: "pt2-btn",
                    kind: "button",
                    props: { variant: "primary", size: "md" },
                    text: "Get Pro Access",
                  },
                ],
              },
              {
                id: "card-t3",
                kind: "section",
                props: { pad: "md", radius: "md" },
                children: [
                  { id: "pt3-name", kind: "text", props: { size: "md", weight: "bold" }, text: "Enterprise" },
                  { id: "pt3-cost", kind: "text", props: { size: "xl", weight: "bold" }, text: "$199/mo" },
                  {
                    id: "pt3-desc",
                    kind: "text",
                    props: { size: "sm", color: "muted" },
                    text: "Dedicated hosting, custom webhook pipelines, SLA, and priority support.",
                  },
                  {
                    id: "pt3-btn",
                    kind: "button",
                    props: { variant: "secondary", size: "md" },
                    text: "Contact Sales",
                  },
                ],
              },
            ],
          },
        ],
      },
    },
    {
      id: "comp-lead-form",
      title: "Lead Capture & Contact",
      category: "Forms",
      description: "Conversion-optimized lead capture form with instant submission handling.",
      template: {
        id: "sec-form-" + Date.now(),
        kind: "section",
        props: { pad: "xl", align: "center" },
        children: [
          {
            id: "txt-form-h",
            kind: "text",
            props: { size: "lg", weight: "bold", align: "center" },
            text: "Get in Touch with our Studio",
          },
          {
            id: "txt-form-sub",
            kind: "text",
            props: { size: "sm", color: "muted", align: "center" },
            text: "We respond to all project inquiries within 2 hours.",
          },
          {
            id: "form-main-" + Date.now(),
            kind: "form",
            props: { action: "#", method: "POST" },
            children: [
              {
                id: "txt-f-name",
                kind: "text",
                props: { size: "sm", weight: "semibold" },
                text: "Your Name & Company",
              },
              {
                id: "txt-f-mail",
                kind: "text",
                props: { size: "sm", weight: "semibold" },
                text: "Email Address",
              },
              {
                id: "btn-f-sub",
                kind: "button",
                props: { variant: "primary", size: "lg" },
                text: "Submit Project Brief →",
              },
            ],
          },
        ],
      },
    },
  ],
};
