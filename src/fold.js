function fold(node) {
  if (!node) return document.createTextNode("");

  const tag = _tagFor(node.kind);
  const el = document.createElement(tag);
  el.dataset.id = node.id;
  el.dataset.kind = node.kind;

  _applyTokens(el, node);
  _applyContent(el, node);

  if (node.children && node.children.length) {
    node.children.forEach(child => el.appendChild(fold(child)));
  }

  return el;
}

function _tagFor(kind) {
  const map = {
    page: "div",
    section: "section",
    text: "p",
    image: "img",
    button: "button",
    list: "ul",
    form: "form",
    grid: "div",
  };
  return map[kind] || "div";
}

function _applyTokens(el, node) {
  const props = node.props || {};
  const style = el.style;

  if (props.size) style.fontSize = "var(--t" + _sizeToNum(props.size) + ")";
  if (props.weight) style.fontWeight = "var(--w" + _weightToNum(props.weight) + ")";
  if (props.pad) style.padding = "var(--s" + _padToNum(props.pad) + ")";
  if (props.gap) style.gap = "var(--s" + _gapToNum(props.gap) + ")";
  if (props.align) style.textAlign = props.align;
  if (props.color) style.color = props.color === "muted" ? "var(--muted)" : "var(--fg)";
  if (props.variant === "primary") { style.background = "var(--c1)"; style.color = "var(--bg)"; }
  if (props.src) el.src = props.src;
  if (props.radius) style.borderRadius = "var(--r" + _radiusToNum(props.radius) + ")";
  if (props.direction === "row") { style.display = "flex"; style.flexDirection = "row"; }
  if (node.kind === "grid") { style.display = "grid"; style.gridTemplateColumns = "repeat(" + (props.cols || 2) + ", 1fr)"; }
  if (node.kind === "page") { style.minHeight = "100vh"; }
  if (node.kind === "section") { style.padding = "var(--s5)"; }
  if (node.kind === "button") { style.border = "0"; style.padding = "var(--s2) var(--s4)"; style.cursor = "pointer"; style.borderRadius = "var(--r2)"; }
}

function _applyContent(el, node) {
  if (node.text && node.kind !== "image") el.textContent = node.text;
}

function _sizeToNum(s) { return { sm: 2, md: 3, lg: 5, xl: 7 }[s] || 3; }
function _weightToNum(w) { return { normal: 1, semibold: 2, bold: 3 }[w] || 1; }
function _padToNum(p) { return { sm: 2, md: 3, lg: 5, xl: 6 }[p] || 4; }
function _gapToNum(g) { return { sm: 1, md: 2, lg: 3, xl: 5 }[g] || 2; }
function _radiusToNum(r) { return { none: 1, sm: 2, md: 3, lg: 4 }[r] || 1; }
