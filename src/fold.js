/**
 * BlueWorldAndRed - Design OS
 * The Pure Fold Function (IR -> Semantic DOM Compiler)
 */
function fold(node) {
  if (!node) {
    return document.createTextNode("");
  }

  const tag = _tagFor(node.kind);
  const el = document.createElement(tag);
  el.dataset.id = node.id;
  el.dataset.kind = node.kind;

  _applyTokens(el, node);
  _applyContent(el, node);

  if (node.children && node.children.length) {
    node.children.forEach((child) => {
      const childEl = fold(child);
      el.appendChild(childEl);
    });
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

  // Typography tokens
  if (props.size) {
    const sizeMap = {
      xs: "var(--t1)",
      sm: "var(--t2)",
      md: "var(--t3)",
      lg: "var(--t5)",
      xl: "var(--t7)",
      "2xl": "var(--t8)",
    };
    style.fontSize = sizeMap[props.size] || "var(--t3)";
  }

  if (props.weight) {
    const weightMap = {
      normal: "var(--w1)",
      medium: "var(--w2)",
      semibold: "var(--w3)",
      bold: "var(--w4)",
      heavy: "var(--w5)",
    };
    style.fontWeight = weightMap[props.weight] || "var(--w1)";
  }

  if (props.align) {
    if (node.kind === "section" && props.direction === "row") {
      style.justifyContent =
        props.align === "center"
          ? "center"
          : props.align === "right"
            ? "flex-end"
            : props.align === "space-between"
              ? "space-between"
              : "flex-start";
    } else {
      style.textAlign = props.align;
    }
  }

  // Color tokens — essentialist palette (no blue/red/purple)
  if (props.color) {
    const colorMap = {
      primary: "var(--accent)",
      secondary: "var(--fg-secondary)",
      muted: "var(--fg-muted)",
      accent: "var(--accent)",
      danger: "var(--warning)",
      inverse: "var(--paper)",
    };
    style.color = colorMap[props.color] || props.color;
  }

  // Padding tokens
  if (props.pad) {
    const padMap = { none: "0", sm: "var(--s2)", md: "var(--s3)", lg: "var(--s5)", xl: "var(--s7)" };
    style.padding = padMap[props.pad] || "var(--s3)";
  }

  // Gap tokens
  if (props.gap) {
    const gapMap = { none: "0", sm: "var(--s1)", md: "var(--s2)", lg: "var(--s3)", xl: "var(--s5)" };
    style.gap = gapMap[props.gap] || "var(--s2)";
  }

  // Radius tokens
  if (props.radius) {
    const radiusMap = {
      none: "var(--r1)",
      sm: "var(--r2)",
      md: "var(--r3)",
      lg: "var(--r4)",
      full: "var(--r-full)",
    };
    style.borderRadius = radiusMap[props.radius] || "var(--r2)";
  }

  // Direction / Layout tokens
  if (props.direction === "row") {
    style.display = "flex";
    style.flexDirection = "row";
    style.alignItems = "center";
    if (!props.gap) {
      style.gap = "var(--s2)";
    }
  } else if (props.direction === "column") {
    style.display = "flex";
    style.flexDirection = "column";
  }

  // Variant for buttons and cards
  if (props.variant) {
    el.dataset.variant = props.variant;
  }

  // Node-specific defaults
  if (node.kind === "grid") {
    style.display = "grid";
    const cols = parseInt(props.cols, 10) || 2;
    style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
  }

  if (node.kind === "button") {
    el.type = "button";
    if (!props.variant) {
      el.dataset.variant = "primary";
    }
  }

  if (node.kind === "image") {
    el.src =
      props.src ||
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=60";
    el.alt = props.alt || "Design OS Graphic Asset";
    if (props.radius) {
      style.borderRadius = "var(--r" + _radiusToNum(props.radius) + ")";
    }
  }

  if (node.kind === "form") {
    if (props.action) {
      el.action = props.action;
    }
    if (props.method) {
      el.method = props.method;
    }
  }
}

function _applyContent(el, node) {
  if (node.text && node.kind !== "image") {
    el.textContent = node.text;
  }
}

function _radiusToNum(r) {
  return { none: 1, sm: 2, md: 3, lg: 4, full: "-full" }[r] || 2;
}
