/* BlueWorldAndRed — Store Application
 * AI-powered frontend generation, template catalog, and deal-closing flows.
 * Stack: jQuery + vanilla JS. No build step.
 */

const StoreApp = (function($) {
  'use strict';

  // ── State ──
  const state = {
    style: 'dark',
    iterations: [],
    templates: [],
    generating: false,
    selectedIteration: null,
  };

  // ── Template Catalog ──
  const TEMPLATES = [
    {
      id: 'saas-landing',
      name: 'SaaS Landing',
      category: 'B2B Software',
      description: 'High-converting SaaS landing page with hero, features, pricing, and social proof.',
      gradient: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
      tags: ['SaaS', 'Landing', 'Pricing'],
    },
    {
      id: 'agency-portfolio',
      name: 'Agency Portfolio',
      category: 'Creative Agency',
      description: 'Showcase work with a bold portfolio grid, case studies, and team section.',
      gradient: 'linear-gradient(135deg, #8b5cf6, #ef4444)',
      tags: ['Agency', 'Portfolio', 'Creative'],
    },
    {
      id: 'dashboard-ui',
      name: 'Dashboard UI',
      category: 'Product',
      description: 'Clean analytics dashboard with sidebar, metrics cards, charts, and data tables.',
      gradient: 'linear-gradient(135deg, #10b981, #3b82f6)',
      tags: ['Dashboard', 'Analytics', 'B2B'],
    },
    {
      id: 'ecommerce-storefront',
      name: 'E-Commerce Storefront',
      category: 'Retail',
      description: 'Modern storefront with product grid, filters, cart, and checkout flow.',
      gradient: 'linear-gradient(135deg, #f59e0b, #ef4444)',
      tags: ['E-Commerce', 'Retail', 'Store'],
    },
    {
      id: 'launch-landing',
      name: 'Product Launch',
      category: 'Startup',
      description: 'Pre-launch page with countdown, waitlist form, and feature teasers.',
      gradient: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
      tags: ['Startup', 'Launch', 'Waitlist'],
    },
    {
      id: 'docs-site',
      name: 'Documentation Site',
      category: 'Developer Tools',
      description: 'Technical docs with sidebar nav, code blocks, search, and dark mode.',
      gradient: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
      tags: ['Docs', 'Developer', 'Technical'],
    },
    {
      id: 'fintech-landing',
      name: 'FinTech Landing',
      category: 'Finance',
      description: 'Trust-building design for fintech products with security badges and compliance.',
      gradient: 'linear-gradient(135deg, #059669, #0d9488)',
      tags: ['FinTech', 'Trust', 'Security'],
    },
    {
      id: 'marketplace',
      name: 'Marketplace Platform',
      category: 'Platform',
      description: 'Two-sided marketplace with vendor cards, ratings, and search.',
      gradient: 'linear-gradient(135deg, #7c3aed, #3b82f6)',
      tags: ['Marketplace', 'Platform', 'B2B'],
    },
  ];

  // ── DOM Ready ──
  function init() {
    renderTemplates();
    bindEvents();
    initScrollSpy();
  }

  // ── Event Bindings ──
  function bindEvents() {
    // Style selector buttons
    $('.gen-style-btn').on('click', function() {
      $('.gen-style-btn').removeClass('active').attr('style', function() {
        return $(this).attr('data-original-style') || '';
      });
      $(this).addClass('active');
      state.style = $(this).data('style');
      updateStyleButtons();
    });

    // Store original styles for toggle
    $('.gen-style-btn').each(function() {
      $(this).attr('data-original-style', $(this).attr('style'));
    });

    // Generate button
    $('#btn-generate').on('click', handleGenerate);

    // Enter key in prompt
    $('#gen-prompt').on('keydown', function(e) {
      if (e.key === 'Enter' && e.ctrlKey) {
        handleGenerate();
      }
    });

    // Template cards — click to populate prompt
    $(document).on('click', '.template-card', function() {
      const tmpl = TEMPLATES.find(t => t.id === $(this).data('id'));
      if (tmpl) {
        $('#gen-prompt').val(generatePromptFromTemplate(tmpl));
        scrollToGenerator();
      }
    });

    // Iteration selection
    $(document).on('click', '.iteration-card', function() {
      $('.iteration-card').removeClass('selected');
      $(this).addClass('selected');
      state.selectedIteration = $(this).data('index');
    });

    // Modal controls
    $('#close-modal').on('click', closeModal);
    $('#iteration-modal').on('click', function(e) {
      if (e.target === this) closeModal();
    });
    $('#btn-deploy').on('click', handleDeploy);
    $('#btn-download').on('click', handleDownload);

    // Deploy from iteration card button
    $(document).on('click', '.btn-deploy-card', function(e) {
      e.stopPropagation();
      const idx = $(this).closest('.iteration-card').data('index');
      deployIteration(idx);
    });
  }

  // ── Style Button Updates ──
  function updateStyleButtons() {
    $('.gen-style-btn').each(function() {
      const $btn = $(this);
      const isActive = $btn.data('style') === state.style;
      if (isActive) {
        $btn.attr('style', 'background:rgba(59,130,246,0.15);color:var(--br-blue);border:1px solid rgba(59,130,246,0.3);');
      } else {
        $btn.attr('style', 'background:var(--br-surface2);color:var(--br-muted);border:1px solid var(--br-border);');
      }
    });
  }

  // ── Template Rendering ──
  function renderTemplates() {
    const $grid = $('#template-grid');
    if (!$grid.length) return;

    $grid.html(TEMPLATES.map(tmpl => `
      <div class="template-card card-lift br3 overflow-hidden pointer" data-id="${tmpl.id}" style="background:var(--br-surface-2); border:1px solid var(--br-border);">
        <div class="pv4 tc" style="background:${tmpl.gradient};">
          <span class="white fw7 f5">${tmpl.name}</span>
        </div>
        <div class="p3">
          <span class="br-blue f7 fw6">${tmpl.category}</span>
          <p class="br-muted f7 lh-copy mt2 mb3">${tmpl.description}</p>
          <div class="flex flex-wrap gap1">
            ${tmpl.tags.map(tag => `<span class="ph2 pv1 br2 f7" style="background:rgba(59,130,246,0.08);color:var(--br-blue);font-size:11px;">${tag}</span>`).join('')}
          </div>
        </div>
      </div>
    `).join(''));
  }

  // ── Prompt Generation from Template ──
  function generatePromptFromTemplate(tmpl) {
    return `${tmpl.name} — ${tmpl.description}

Style: ${state.style}
Target: B2B ${tmpl.category} audience
Sections needed: Hero headline + subhead + CTA, Feature grid (3-4 features), Social proof / logos, Pricing or metrics, Footer with contact
Tone: Professional, conversion-focused, modern
Key differentiation: ${tmpl.tags.join(', ')}`;
  }

  // ── Generation Handler ──
  async function handleGenerate() {
    const prompt = $('#gen-prompt').val().trim();
    if (!prompt) {
      $('#gen-prompt').focus();
      shakeElement($('#gen-prompt'));
      return;
    }

    if (state.generating) return;
    state.generating = true;

    const count = parseInt($('#gen-count').val(), 10) || 3;
    const $btn = $('#btn-generate');
    const $status = $('#gen-status');

    $btn.prop('disabled', true).text('⏳ Generating...');
    $status.text('Generating...').css('color', 'var(--br-amber)');

    // Clear previous
    state.iterations = [];
    $('#iterations-grid').empty();

    // Simulate streaming generation with progressive reveal
    try {
      const results = await generateIterations(prompt, count);

      // Render progressively
      results.forEach((result, i) => {
        setTimeout(() => {
          state.iterations.push(result);
          appendIterationCard(result, i);

          if (i === results.length - 1) {
            $btn.prop('disabled', false).text('⚡ Generate');
            $status.text(`${results.length} iterations ready`).css('color', 'var(--br-green)');
            state.generating = false;
          }
        }, i * 600);
      });
    } catch (err) {
      console.error('Generation error:', err);
      $btn.prop('disabled', false).text('⚡ Generate');
      $status.text('Error — try again').css('color', 'var(--br-red)');
      state.generating = false;
    }
  }

  // ── AI Generation (calls Cerebras API via PHP proxy) ──
  async function generateIterations(prompt, count) {
    const results = [];

    try {
      // Call our PHP proxy which forwards to Cerebras
      const response = await $.ajax({
        url: '/api/generate.php',
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({
          prompt: prompt,
          style: state.style,
          count: count,
        }),
        timeout: 60000,
      });

      if (response.iterations && response.iterations.length) {
        return response.iterations;
      }
      // Fallback if API returns unexpected shape
      throw new Error('Unexpected API response');
    } catch (apiErr) {
      console.warn('API unavailable, using client-side generation:', apiErr.message);
      // Client-side generation fallback (always works)
      for (let i = 0; i < count; i++) {
        results.push(generateClientIteration(prompt, state.style, i));
      }
      return results;
    }
  }

  // ── Client-Side Iteration Generator (fallback + offline) ──
  function generateClientIteration(prompt, style, index) {
    const variations = generateVariations(prompt, style, index);
    const html = buildHTML(variations, style);

    return {
      id: `iter-${Date.now()}-${index}`,
      title: variations.title,
      subtitle: variations.subtitle,
      html: html,
      style: style,
      timestamp: Date.now(),
    };
  }

  function generateVariations(prompt, style, index) {
    const themes = [
      { title: 'Built for Speed', subtitle: 'Deploy production-grade frontend in hours, not weeks. Your vision, our engine, instant results.' },
      { title: 'Ship at the Speed of Thought', subtitle: 'From prompt to production. AI-powered design iterations that close deals.' },
      { title: 'Frontend, Solved.', subtitle: 'Stop waiting on agencies. Get multiple visual directions instantly and ship the same day.' },
      { title: 'Your Vision. Amplified.', subtitle: 'Professional frontend that converts. Trained on what works, delivered at what scales.' },
      { title: 'The Future is Generated', subtitle: 'B2B design at machine speed. Iterate, choose, deploy — before your next meeting.' },
      { title: 'Designed to Convert', subtitle: 'Every pixel engineered for conversion. Enterprise-grade aesthetics, startup speed.' },
    ];

    const ctas = ['Get Started', 'Start Free Trial', 'See It Live', 'Request Demo', 'Build Now', 'Generate Mine'];
    const cta = ctas[index % ctas.length];
    const theme = themes[index % themes.length];

    return {
      title: theme.title,
      subtitle: theme.subtitle,
      cta: cta,
      features: generateFeatures(prompt, index),
      colors: getStyleColors(style),
    };
  }

  function generateFeatures(prompt, seed) {
    const allFeatures = [
      { icon: '⚡', title: 'Instant Generation', desc: 'From brief to complete frontend in under 60 seconds.' },
      { icon: '🎨', title: 'Multiple Directions', desc: 'Get several visual styles to choose from. Pick your favorite.' },
      { icon: '📱', title: 'Fully Responsive', desc: 'Mobile, tablet, desktop — pixel-perfect on every screen.' },
      { icon: '🚀', title: 'Edge Deployed', desc: 'One click to global CDN. Live URL in seconds.' },
      { icon: '♿', title: 'Accessible by Default', desc: 'WCAG 2.1 AA compliant. Semantic HTML. Keyboard navigable.' },
      { icon: '🔧', title: 'Production Code', desc: 'Clean, documented, handoff-ready HTML/CSS/JS source.' },
      { icon: '🧩', title: 'Component Library', desc: 'Built with UnoCSS + Tachyons. Fully customizable.' },
      { icon: '📊', title: 'Conversion Optimized', desc: 'CTAs, social proof, and flow patterns that drive action.' },
    ];

    // Seed-based selection for variety
    const features = [];
    for (let i = 0; i < 4; i++) {
      features.push(allFeatures[(seed * 2 + i) % allFeatures.length]);
    }
    return features;
  }

  function getStyleColors(style) {
    const palettes = {
      dark: { bg: '#090a0f', surface: '#11131a', text: '#f8fafc', accent: '#3b82f6', muted: '#64748b' },
      light: { bg: '#ffffff', surface: '#f8fafc', text: '#0f172a', accent: '#3b82f6', muted: '#64748b' },
      gradient: { bg: '#0f0a1e', surface: '#1a1030', text: '#f8fafc', accent: '#8b5cf6', muted: '#94a3b8' },
      minimal: { bg: '#fafafa', surface: '#ffffff', text: '#18181b', accent: '#000000', muted: '#71717a' },
    };
    return palettes[style] || palettes.dark;
  }

  function buildHTML(v, style) {
    const c = v.colors;
    return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${v.title}</title>
<link rel="stylesheet" href="https://unpkg.com/tachyons@4.12.0/css/tachyons.min.css">
<style>:root{--bg:${c.bg};--surface:${c.surface};--text:${c.text};--accent:${c.accent};--muted:${c.muted};}body{background:var(--bg);color:var(--text);font-family:Inter,sans-serif;margin:0;}</style>
</head><body>
<section class="min-vh-100 flex items-center justify-center" style="background:var(--bg)">
  <div class="mw8 center ph4 tc">
    <h1 class="f-headline fw9 lh-title mb3" style="color:var(--text)">${v.title}</h1>
    <p class="f3 mw6 center lh-copy mb4" style="color:var(--muted)">${v.subtitle}</p>
    <a href="#" class="dib ph4 pv3 br3 f4 fw7 white no-underline" style="background:var(--accent)">${v.cta} →</a>
  </div>
</section>
<section class="pv5" style="background:var(--surface)">
  <div class="mw8 center ph4">
    <h2 class="f3 fw8 tc mb4" style="color:var(--text)">Why Teams Choose Us</h2>
    <div class="grid gap4" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));">
      ${v.features.map(f => `<div class="br3 p4" style="background:var(--bg)"><div class="f2 mb2">${f.icon}</div><h3 class="f5 fw7 mb1" style="color:var(--text)">${f.title}</h3><p class="f7 lh-copy" style="color:var(--muted)">${f.desc}</p></div>`).join('')}
    </div>
  </div>
</section>
<footer class="pv4 tc" style="background:var(--surface);border-top:1px solid rgba(100,116,139,0.2)">
  <p class="f7" style="color:var(--muted)">© 2026 — Built with BlueWorldAndRed AI</p>
</footer>
</body></html>`;
  }

  // ── Iteration Card Rendering ──
  function appendIterationCard(iteration, index) {
    const $grid = $('#iterations-grid');
    const $card = $(`
      <div class="iteration-card fade-in-up" data-index="${index}">
        <div class="pv4 ph3" style="background:var(--br-surface2); border-bottom:1px solid var(--br-border);">
          <div class="flex justify-between items-center">
            <span class="f6 fw6 white">Iteration ${String.fromCharCode(65 + index)}</span>
            <span class="ph2 pv1 br2 f7 fw6" style="background:rgba(16,185,129,0.12);color:var(--br-green);font-size:11px;">Ready</span>
          </div>
          <h4 class="f5 fw7 white mt2 mb1">${iteration.title}</h4>
          <p class="br-muted f7 lh-copy">${iteration.subtitle}</p>
        </div>
        <div class="p3">
          <div class="br3 mb3 overflow-hidden" style="height:180px;background:var(--br-dark);border:1px solid var(--br-border);position:relative;">
            <iframe class="w-100 h-100" style="border:none;transform:scale(0.5);transform-origin:top left;width:200%;height:200%;" srcdoc="${iteration.html.replace(/"/g, '&quot;')}"></iframe>
          </div>
          <div class="flex gap2">
            <button class="btn-deploy-card flex-1 br3 pv2 f7 fw6 white" style="background:var(--br-blue);border:none;cursor:pointer;">▲ Deploy</button>
            <button class="flex-1 br3 pv2 f7 fw6" data-index="${index}" style="background:var(--br-surface);color:var(--br-muted);border:1px solid var(--br-border);cursor:pointer;">⬇ Download</button>
          </div>
        </div>
      </div>
    `);
    $grid.append($card);
  }

  // ── Deploy & Download ──
  function deployIteration(index) {
    const iter = state.iterations[index];
    if (!iter) return;

    // Open deploy flow — in production this would POST to Vercel API
    alert(`Deploy "${iter.title}" to Vercel edge.\n\nIn production, this triggers:\n1. POST /api/deploy with HTML\n2. Vercel deployment\n3. Live URL returned\n\nIteration ID: ${iter.id}`);
  }

  function handleDeploy() {
    if (state.selectedIteration !== null) {
      deployIteration(state.selectedIteration);
      closeModal();
    }
  }

  function handleDownload() {
    if (state.selectedIteration === null) return;
    const iter = state.iterations[state.selectedIteration];
    if (!iter) return;

    const blob = new Blob([iter.html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${iter.title.replace(/\s+/g, '-').toLowerCase()}.html`;
    a.click();
    URL.revokeObjectURL(url);
    closeModal();
  }

  // ── Modal ──
  function openModal(content) {
    $('#modal-content').html(content);
    $('#iteration-modal').removeClass('dn').addClass('flex');
  }

  function closeModal() {
    $('#iteration-modal').addClass('dn').removeClass('flex');
  }

  // ── Utility ──
  function shakeElement($el) {
    $el.css('animation', 'none');
    setTimeout(() => {
      $el.css('animation', 'shake 0.3s ease');
    }, 10);
  }

  function scrollToGenerator() {
    $('html, body').animate({ scrollTop: $('#generator').offset().top - 80 }, 400);
  }

  function initScrollSpy() {
    // Add active class to nav items on scroll
    const sections = $('section[id]');
    $(window).on('scroll', function() {
      const scrollPos = $(window).scrollTop() + 120;
      sections.each(function() {
        const $section = $(this);
        const top = $section.offset().top;
        const bottom = top + $section.outerHeight();
        if (scrollPos >= top && scrollPos < bottom) {
          const id = $section.attr('id');
          // Could update nav active state here
        }
      });
    });
  }

  // ── Public API ──
  return {
    init: init,
    state: state,
  };

})(jQuery);
