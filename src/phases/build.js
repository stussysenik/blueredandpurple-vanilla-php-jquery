/**
 * BlueWorldAndRed - Design OS
 * Phase 3: Build (Document IR -> Semantic Production HTML/CSS Compiler)
 */
const BuildPhase = {
  init() {
    BuildPhase.bind();
  },

  compileToHtml(doc) {
    if (!doc) {
      doc = Doc.current;
    }
    if (!doc) {
      return "";
    }

    const title = (doc.props && doc.props.title) || "BlueWorldAndRed Web Production";
    const bodyHtml = _nodeToSemanticHtml(doc, 2);

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${_escapeHtml(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    :root {
      --u: 8px;
      --s1: 8px; --s2: 16px; --s3: 24px; --s4: 32px; --s5: 48px; --s6: 64px; --s7: 96px;
      --t1: 11px; --t2: 13px; --t3: 15px; --t4: 18px; --t5: 22px; --t6: 28px; --t7: 36px; --t8: 48px;
      --w1: 400; --w2: 500; --w3: 600; --w4: 700; --w5: 800;
      --r1: 0px; --r2: 6px; --r3: 10px; --r4: 16px; --r-full: 9999px;
      --c-blue: #3b82f6; --c-blue-hover: #2563eb;
      --c-red: #ef4444; --c-purple: #8b5cf6; --c-green: #10b981;
      --bg: #090a0f; --fg: #f8fafc; --fg-muted: #94a3b8; --border: #232838;
      --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: var(--font-sans);
      background-color: var(--bg);
      color: var(--fg);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }
    .container { width: 100%; max-width: 1200px; margin: 0 auto; }
    section { position: relative; width: 100%; box-sizing: border-box; }
    p { margin: 0; word-break: break-word; }
    button, .btn {
      display: inline-flex; align-items: center; justify-content: center;
      font-family: inherit; font-size: var(--t3); font-weight: var(--w3);
      padding: 10px 20px; border-radius: var(--r2); border: 1px solid transparent;
      cursor: pointer; text-decoration: none; transition: transform 120ms ease, filter 120ms ease;
    }
    button:hover, .btn:hover { transform: translateY(-1px); filter: brightness(1.08); }
    .btn-primary { background: var(--c-blue); color: #ffffff; }
    .btn-secondary { background: #1e293b; color: #f8fafc; border-color: #334155; }
    .btn-accent { background: var(--c-purple); color: #ffffff; }
    .grid { display: grid; width: 100%; }
    @media (max-width: 768px) {
      .grid { grid-template-columns: 1fr !important; }
      section { padding: var(--s3) var(--s2) !important; }
    }
  </style>
</head>
<body>
  <div class="container">
${bodyHtml}
  </div>
</body>
</html>`;
  },

  refresh() {
    const code = BuildPhase.compileToHtml(Doc.current);
    $("#build-code-output").val(code);
  },

  bind() {
    $("#btn-refresh-build").on("click", function () {
      BuildPhase.refresh();
      App.toast("Compiled semantic HTML5 bundle!", "success");
    });

    $("#btn-copy-build-html").on("click", function () {
      const code = $("#build-code-output").val();
      if (navigator.clipboard) {
        navigator.clipboard.writeText(code).then(() => {
          App.toast("HTML code copied to clipboard!", "success");
        });
      }
    });

    $("#btn-proceed-to-ship").on("click", function () {
      App.switchPhaseStep("ship");
      if (typeof ShipPhase !== "undefined") {
        ShipPhase.refresh();
      }
    });
  },
};

function _escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function _nodeToSemanticHtml(node, indentLevel = 2) {
  if (!node) {
    return "";
  }
  const indent = "  ".repeat(indentLevel);
  const tag = _tagForSemantic(node.kind);
  const inlineStyles = _computeInlineStyles(node);
  const styleAttr = inlineStyles ? ` style="${inlineStyles}"` : "";
  const classAttr = _computeClasses(node);

  if (node.kind === "image") {
    const src =
      (node.props && node.props.src) || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800";
    const alt = (node.props && node.props.alt) || "Graphic Asset";
    return `${indent}<img src="${_escapeHtml(src)}" alt="${_escapeHtml(alt)}"${classAttr}${styleAttr}>`;
  }

  let childrenHtml = "";
  if (node.text) {
    childrenHtml = _escapeHtml(node.text);
  } else if (node.children && node.children.length) {
    childrenHtml =
      "\n" + node.children.map((c) => _nodeToSemanticHtml(c, indentLevel + 1)).join("\n") + "\n" + indent;
  }

  return `${indent}<${tag}${classAttr}${styleAttr}>${childrenHtml}</${tag}>`;
}

function _tagForSemantic(kind) {
  const map = {
    page: "main",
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

function _computeClasses(node) {
  const classes = [];
  if (node.kind === "grid") {
    classes.push("grid");
  }
  if (node.kind === "button") {
    const variant = (node.props && node.props.variant) || "primary";
    classes.push(`btn btn-${variant}`);
  }
  return classes.length ? ` class="${classes.join(" ")}"` : "";
}

function _computeInlineStyles(node) {
  const styles = [];
  const props = node.props || {};

  if (props.size) {
    const sizeMap = {
      xs: "var(--t1)",
      sm: "var(--t2)",
      md: "var(--t3)",
      lg: "var(--t5)",
      xl: "var(--t7)",
      "2xl": "var(--t8)",
    };
    if (sizeMap[props.size]) {
      styles.push(`font-size: ${sizeMap[props.size]}`);
    }
  }
  if (props.weight) {
    const weightMap = {
      normal: "var(--w1)",
      medium: "var(--w2)",
      semibold: "var(--w3)",
      bold: "var(--w4)",
      heavy: "var(--w5)",
    };
    if (weightMap[props.weight]) {
      styles.push(`font-weight: ${weightMap[props.weight]}`);
    }
  }
  if (props.align) {
    styles.push(`text-align: ${props.align}`);
  }
  if (props.color) {
    const colorMap = {
      primary: "var(--c-blue)",
      secondary: "var(--fg-muted)",
      muted: "var(--fg-muted)",
      accent: "var(--c-purple)",
      danger: "var(--c-red)",
    };
    if (colorMap[props.color]) {
      styles.push(`color: ${colorMap[props.color]}`);
    }
  }
  if (props.pad) {
    const padMap = { none: "0", sm: "var(--s2)", md: "var(--s3)", lg: "var(--s5)", xl: "var(--s7)" };
    if (padMap[props.pad]) {
      styles.push(`padding: ${padMap[props.pad]}`);
    }
  }
  if (props.gap) {
    const gapMap = { none: "0", sm: "var(--s1)", md: "var(--s2)", lg: "var(--s3)", xl: "var(--s5)" };
    if (gapMap[props.gap]) {
      styles.push(`gap: ${gapMap[props.gap]}`);
    }
  }
  if (props.radius) {
    const radMap = { sm: "var(--r2)", md: "var(--r3)", lg: "var(--r4)", full: "var(--r-full)" };
    if (radMap[props.radius]) {
      styles.push(`border-radius: ${radMap[props.radius]}`);
    }
  }
  if (node.kind === "grid" && props.cols) {
    styles.push(`grid-template-columns: repeat(${props.cols}, minmax(0, 1fr))`);
  }
  if (props.direction === "row") {
    styles.push("display: flex; flex-direction: row; align-items: center");
    if (props.align === "space-between") {
      styles.push("justify-content: space-between");
    }
  }

  return styles.join("; ");
}
