/**
 * Headless smoke test: loads app.html in jsdom with all src scripts in order,
 * verifies the DOM contract + that the app initializes without errors.
 */
import { JSDOM } from "jsdom";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const failures = [];
const asserts = [];

function check(label, cond) {
  asserts.push({ label, ok: !!cond });
  if (!cond) failures.push(label);
}

// Strip existing <script> tags from the HTML — we inject them ourselves as
// inline scripts in the correct order so each loads exactly once.
let html = readFileSync(join(__dirname, "app.html"), "utf8");
html = html.replace(/<script[^>]*><\/script>/g, "").replace(/<script[^>]*src[^>]*>/g, "");

const dom = new JSDOM(html, {
  runScripts: "dangerously",
  resources: "usable",
  pretendToBeVisual: true,
  url: "http://localhost:8080/app.html",
});
const { window } = dom;

// jsdom lacks matchMedia — stub it before any script runs.
window.matchMedia = window.matchMedia || function (q) {
  return {
    matches: false,
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  };
};
window.requestAnimationFrame = window.requestAnimationFrame || ((cb) => setTimeout(cb, 0));

const doc = window.document;

// jQuery is loaded via CDN in the browser — inject it as a script tag so it
// becomes the global $/jQuery exactly as in the browser.
const jqueryScript = doc.createElement("script");
jqueryScript.src = "https://code.jquery.com/jquery-3.7.1.min.js";
doc.head.appendChild(jqueryScript);

// Load app scripts in the exact order app.html does, as inline <script> tags
// so top-level `const X =` bindings become true globals.
const scriptPaths = [
  "src/icons.js",
  "src/theme.js",
  "src/navigation.js",
  "src/templates.js",
  "src/doc.js",
  "src/fold.js",
  "src/commands.js",
  "src/canvas.js",
  "src/controls.js",
  "src/inspector.js",
  "src/store.js",
  "src/phases/discover.js",
  "src/phases/design.js",
  "src/phases/build.js",
  "src/phases/ship.js",
  "src/app.js",
];

for (const p of scriptPaths) {
  const s = doc.createElement("script");
  s.textContent = readFileSync(join(__dirname, p), "utf8");
  doc.body.appendChild(s);
}

// Wait for jQuery CDN to load, then init.
await new Promise((resolve) => {
  const t = setInterval(() => {
    if (window.jQuery) {
      clearInterval(t);
      resolve();
    }
  }, 20);
  setTimeout(() => { clearInterval(t); resolve(); }, 5000);
});

// Top-level `const` bindings are global lexical, not window properties —
// capture them onto a test handle via an in-scope eval.
try {
  window.eval(
    "globalThis.__t = { Doc, Canvas, Controls, Inspector, App, Templates, run, fold, svg, navigateTo, toggleTheme, BuildPhase, ShipPhase };"
  );
} catch (e) {
  console.error("capture error:", e.message, "\n", e.stack);
}
const T = window.__t || {};

try {
  T.App.init();
} catch (e) {
  check("App.init() throws no error", false);
  console.error("App.init error:", e.message, "\n", e.stack);
}

// ── DOM contract: IDs the JS modules require ──────────────────────────
check("#palette-container exists", window.$("#palette-container").length === 1);
check("#layer-tree-container exists", window.$("#layer-tree-container").length === 1);
check("#prop-list-container exists", window.$("#prop-list-container").length === 1);
check("#inspector-json-area exists", window.$("#inspector-json-area").length === 1);
check("#inspector-html-area exists", window.$("#inspector-html-area").length === 1);
check("#inspector-json-wrapper exists", window.$("#inspector-json-wrapper").length === 1);
check("#inspector-html-wrapper exists", window.$("#inspector-html-wrapper").length === 1);
check("#status-viewport exists", window.$("#status-viewport").length === 1);
check("#canvas exists", window.$("#canvas").length === 1);
check("#canvas-frame exists", window.$("#canvas-frame").length === 1);
check("#toast-container exists", window.$("#toast-container").length === 1);

// ── Globals wired ─────────────────────────────────────────────────────
check("Doc global defined (function namespace)", typeof T.Doc === "function");
check("Canvas global defined", typeof T.Canvas === "object");
check("Controls global defined", typeof T.Controls === "object");
check("Inspector global defined", typeof T.Inspector === "object");
check("App global defined", typeof T.App === "object");
check("Templates global defined", typeof T.Templates === "object");
check("run() defined", typeof T.run === "function");
check("fold() defined", typeof T.fold === "function");
check("svg() defined", typeof T.svg === "function");

// ── App state after init ──────────────────────────────────────────────
check("Doc.current loaded (flagship template)", !!T.Doc.current);
check("Doc.current.kind === 'page'", T.Doc.current && T.Doc.current.kind === "page");
check("palette rendered items", window.$("#palette-container .palette-item").length >= 7);
check("canvas rendered children", window.$("#canvas").children().length > 0);
check("layer tree rendered nodes", window.$("#layer-tree-container .tree-node").length > 0);
// Inspector textareas populate only when the Inspector view is active.
T.App.switchView("inspector");
check("inspector JSON area populated on view switch", window.$("#inspector-json-area").val().length > 0);
check("status-viewport has text", window.$("#status-viewport").text().length > 0);
check("node count stat populated", /nodes/.test(window.$("#stat-node-count").text()));

// ── Interaction: canvas click selects + populates props ────────────────
const firstNode = window.$("#canvas [data-kind]").first();
check("canvas has selectable nodes", firstNode.length === 1);
if (firstNode.length) {
  T.Canvas.select(firstNode.data("id"));
  check("Canvas.select sets Canvas.selected", !!T.Canvas.selected);
  check("prop-list-container populated after select", window.$("#prop-list-container").children().length > 0);
}

// ── Interaction: device switcher updates viewport label ────────────────
T.Canvas.setDevice("mobile");
check("setDevice updates #status-viewport", /mobile|375/.test(window.$("#status-viewport").text().toLowerCase()));

// ── Interaction: inspector tab toggle ──────────────────────────────────
window.$('.inspector-code-tab[data-tab="html"]').trigger("click");
check("HTML tab shows html wrapper", window.$("#inspector-html-wrapper").css("display") !== "none");
check("HTML tab hides json wrapper", window.$("#inspector-json-wrapper").css("display") === "none");
check("HTML area populated with compiled HTML", window.$("#inspector-html-area").val().includes("<!DOCTYPE"));

// ── Scandinavian token contract (source-of-truth: tokens.css) ──────────
// jsdom does not resolve var() chains in getComputedStyle, so assert on the
// stylesheet text directly — that is what the browser will parse.
const tokenCss = readFileSync(join(__dirname, "css", "tokens.css"), "utf8");
check("canvas is pure white (#FFFFFF)", /--paper:\s*#ffffff/.test(tokenCss));
check("ink is pure black (#000000)", /--ink:\s*#000000/.test(tokenCss));
check("border is alpha-black (no tint)", /--border:\s*rgb\(0 0 0/.test(tokenCss));
check("surface is alpha-black (no tint)", /--surface:\s*rgb\(0 0 0/.test(tokenCss));
check("no warm paper (#f7f3ec) remains", !/#f7f3ec/.test(tokenCss));
check("dark theme ground is near-black neutral", /--paper:\s*#0a0a0a/.test(tokenCss));
check("no all-caps in chrome.css", !/text-transform:\s*uppercase/.test(readFileSync(join(__dirname, "css", "chrome.css"), "utf8")));
check("no all-caps in app.js status label", !/viewName\.toUpperCase\(\)/.test(readFileSync(join(__dirname, "src", "app.js"), "utf8")));

// ── Report ─────────────────────────────────────────────────────────────
console.log("\n=== SMOKE TEST RESULTS ===");
for (const a of asserts) {
  console.log(`${a.ok ? "PASS" : "FAIL"}  ${a.label}`);
}
console.log(`\n${asserts.length - failures.length}/${asserts.length} passed`);
if (failures.length) {
  console.log("\nFAILURES:");
  failures.forEach((f) => console.log("  - " + f));
  process.exit(1);
}
console.log("\nALL PASSED");
