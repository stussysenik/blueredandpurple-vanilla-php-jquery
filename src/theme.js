// Essentialist Theme Manager
// localStorage persistence + prefers-color-scheme detection
// Sets data-theme attribute on <html>

(function() {
  const STORAGE_KEY = 'essentialist-theme';
  const root = document.documentElement;
  
  // ── Detect Initial Theme ──────────────────────────────
  function getInitialTheme() {
    // Check localStorage first
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
    
    // Fall back to system preference
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    
    // Default to light
    return 'light';
  }
  
  // ── Apply Theme ───────────────────────────────────────
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);
    
    // Update meta theme-color for mobile browsers
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      const m = document.createElement('meta');
      m.name = 'theme-color';
      m.content = theme === 'dark' ? '#16130F' : '#F7F3EC';
      document.head.appendChild(m);
    } else {
      meta.content = theme === 'dark' ? '#16130F' : '#F7F3EC';
    }
  }
  
  // ── Toggle Theme ──────────────────────────────────────
  window.toggleTheme = function() {
    const current = root.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  };
  
  // ── Listen for System Changes ─────────────────────────
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    // Only auto-switch if user hasn't set a preference
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      applyTheme(e.matches ? 'dark' : 'light');
    }
  });
  
  // ── Init ──────────────────────────────────────────────
  applyTheme(getInitialTheme());
})();
