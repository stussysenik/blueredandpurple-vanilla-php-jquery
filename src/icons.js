/**
 * BlueWorldAndRed — Essentialist Icon System
 * Stroke-based SVG icons. 1.5px stroke, round caps, no fill.
 * Monochromatic — inherits currentColor. Lightweight by design.
 * 
 * Usage: icon('name', 16) or <div data-icon="name">
 */
const Icons = {
  _svg: (path, viewBox = '0 0 24 24') => `<svg viewBox="${viewBox}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`,

  // ── Brand & Logo ──
  brand: () => Icons._svg(`<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/>`),
  spark: () => Icons._svg(`<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>`),

  // ── Main Navigation ──
  studio: () => Icons._svg(`<rect x="3" y="3" width="18" height="18" rx="1"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="9" x2="9" y2="21"/>`),
  pipeline: () => Icons._svg(`<circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 6h8M6 8v8M18 8v8M8 18h8M8 8l4 4M16 8l-4 4"/>`),
  components: () => Icons._svg(`<rect x="3" y="3" width="8" height="8" rx="0.5"/><rect x="13" y="3" width="8" height="8" rx="0.5"/><rect x="3" y="13" width="8" height="8" rx="0.5"/><rect x="13" y="13" width="8" height="8" rx="0.5"/>`),
  templates: () => Icons._svg(`<rect x="4" y="2" width="16" height="20" rx="1"/><line x1="8" y1="7" x2="16" y2="7"/><line x1="8" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="12" y2="15"/>`),
  tokens: () => Icons._svg(`<line x1="4" y1="6" x2="20" y2="6"/><circle cx="7" cy="6" r="1.5"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="14" cy="12" r="1.5"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="10" cy="18" r="1.5"/>`),
  handoff: () => Icons._svg(`<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>`),
  inspector: () => Icons._svg(`<polyline points="8,7 4,12 8,17"/><polyline points="16,7 20,12 16,17"/><line x1="13" y1="5" x2="11" y2="19"/>`),

  // ── Block Primitives (Palette) ──
  section: () => Icons._svg(`<rect x="3" y="5" width="18" height="14" rx="0.5"/>`),
  text: () => Icons._svg(`<path d="M5 6v2h4v10h2V8h4V6H5z"/>`),
  button: () => Icons._svg(`<rect x="3" y="8" width="18" height="8" rx="2"/><line x1="9" y1="12" x2="15" y2="12"/>`),
  image: () => Icons._svg(`<rect x="3" y="3" width="18" height="18" rx="1"/><circle cx="8" cy="8" r="2"/><path d="M21 15l-5-5L5 21"/>`),
  grid: () => Icons._svg(`<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>`),
  list: () => Icons._svg(`<line x1="9" y1="6" x2="20" y2="6"/><line x1="9" y1="12" x2="20" y2="12"/><line x1="9" y1="18" x2="20" y2="18"/><circle cx="5" cy="6" r="1"/><circle cx="5" cy="12" r="1"/><circle cx="5" cy="18" r="1"/>`),
  form: () => Icons._svg(`<rect x="3" y="4" width="18" height="4" rx="0.5"/><rect x="3" y="10" width="18" height="10" rx="0.5"/>`),

  // ── Actions ──
  undo: () => Icons._svg(`<polyline points="9 14 4 9 9 4"/><path d="M4 9h11a6 6 0 0 1 0 12h-3"/>`),
  redo: () => Icons._svg(`<polyline points="15 14 20 9 15 4"/><path d="M20 9H9a6 6 0 0 0 0 12h3"/>`),
  reset: () => Icons._svg(`<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><polyline points="3 3 3 8 8 8"/>`),
  theme: () => Icons._svg(`<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`),
  deploy: () => Icons._svg(`<path d="M12 2L3 7l9 5 9-5-9-5z"/><polyline points="3 12 9 17 15 12"/><line x1="21" y1="7" x2="21" y2="17"/>`),
  download: () => Icons._svg(`<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>`),
  upload: () => Icons._svg(`<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>`),
  copy: () => Icons._svg(`<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>`),
  paste: () => Icons._svg(`<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>`),
  up: () => Icons._svg(`<polyline points="18 15 12 9 6 15"/>`),
  down: () => Icons._svg(`<polyline points="6 9 12 15 18 9"/>`),
  left: () => Icons._svg(`<polyline points="15 18 9 12 15 6"/>`),
  right: () => Icons._svg(`<polyline points="9 18 15 12 9 6"/>`),
  add: () => Icons._svg(`<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>`),
  clone: () => Icons._svg(`<rect x="8" y="8" width="12" height="12" rx="1"/><path d="M16 8V6a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h2"/>`),
  delete: () => Icons._svg(`<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>`),
  close: () => Icons._svg(`<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>`),
  check: () => Icons._svg(`<polyline points="20 6 9 17 4 12"/>`),
  edit: () => Icons._svg(`<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>`),

  // ── Device Previews ──
  desktop: () => Icons._svg(`<rect x="2" y="3" width="20" height="14" rx="1"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>`),
  laptop: () => Icons._svg(`<rect x="3" y="4" width="18" height="12" rx="1"/><line x1="1" y1="20" x2="23" y2="20"/>`),
  tablet: () => Icons._svg(`<rect x="5" y="2" width="14" height="20" rx="1"/><circle cx="12" cy="18" r="0.5"/>`),
  mobile: () => Icons._svg(`<rect x="7" y="2" width="10" height="20" rx="1"/><circle cx="12" cy="18" r="0.5"/>`),

  // ── Status & Indicators ──
  dot: () => Icons._svg(`<circle cx="12" cy="12" r="3"/>`),
  dotOutline: () => Icons._svg(`<circle cx="12" cy="12" r="3"/>`),
  play: () => Icons._svg(`<polygon points="5 3 19 12 5 21 5 3"/>`),
  stop: () => Icons._svg(`<rect x="4" y="4" width="16" height="16" rx="1"/>`),
  pause: () => Icons._svg(`<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>`),
  search: () => Icons._svg(`<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>`),
  settings: () => Icons._svg(`<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>`),
  menu: () => Icons._svg(`<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>`),
  layers: () => Icons._svg(`<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>`),
  lock: () => Icons._svg(`<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>`),
  mail: () => Icons._svg(`<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>`),
  link: () => Icons._svg(`<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>`),
  external: () => Icons._svg(`<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>`),
  eye: () => Icons._svg(`<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>`),
  code: () => Icons._svg(`<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>`),
  palette: () => Icons._svg(`<circle cx="13.5" cy="6.5" r="0.5"/><circle cx="17.5" cy="10.5" r="0.5"/><circle cx="8.5" cy="7.5" r="0.5"/><circle cx="6.5" cy="12.5" r="0.5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>`),
  brush: () => Icons._svg(`<path d="M18.37 2.63a2.121 2.121 0 0 1 3 3L14 13l-4 1 1-4 7.37-7.37z"/><path d="M9 14.5a5.5 5.5 0 1 1-6.363 5.393C3.4 19.1 2.9 18.6 2.6 17.5c.5-.3 1.2-.5 1.9-.5 2.2 0 4-1.5 4.3-3.6.1-.7.2-1.4.2-1.9.9.2 1.9.3 2.5 1.4.4.7.5 1.6.5 2.1"/>`),
  cube: () => Icons._svg(`<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>`),
  zap: () => Icons._svg(`<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>`),
  globe: () => Icons._svg(`<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>`),
  clock: () => Icons._svg(`<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>`),
  calendar: () => Icons._svg(`<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>`),
  user: () => Icons._svg(`<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>`),
  users: () => Icons._svg(`<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>`),
  star: () => Icons._svg(`<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>`),
  heart: () => Icons._svg(`<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>`),
  bolt: () => Icons._svg(`<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2">`),
};

/**
 * Render an icon by name with optional size.
 * Usage: icon('brand', 24) or icon('brand')
 */
function icon(name, size = 16) {
  const fn = Icons[name];
  if (!fn) return `<span style="width:${size}px;height:${size}px;display:inline-block"></span>`;
  return `<span class="icon" style="width:${size}px;height:${size}px;display:inline-flex;align-items:center;justify-content:center">${fn()}</span>`;
}

/**
 * Render a raw SVG icon (for static HTML use)
 */
function svg(name) {
  const fn = Icons[name];
  return fn ? fn() : '';
}
