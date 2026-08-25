/**
 * BlueWorldAndRed - Design OS
 * Controls, Palette, Layer Tree & Token Properties Inspector
 */
const Controls = {
  kinds: [
    { kind: "section", label: "Section", icon: "section" },
    { kind: "text", label: "Text", icon: "text" },
    { kind: "button", label: "Button", icon: "button" },
    { kind: "image", label: "Image", icon: "image" },
    { kind: "grid", label: "Grid", icon: "grid" },
    { kind: "list", label: "List", icon: "list" },
    { kind: "form", label: "Form", icon: "form" },
  ],

  init() {
    if ($("#palette-container").length) {
      Controls.renderPalette();
    }
    if ($("#layer-tree-container").length) {
      Controls.updateLayerTree();
    }
    Controls.bindEvents();
  },

  renderPalette() {
    const paletteHtml = Controls.kinds
      .map(
        (item) => `
      <div class="palette-item" data-add="${item.kind}" title="Add ${item.label}">
        <span class="icon icon-md palette-icon" data-svg="${item.icon}"></span>
        <span>${item.label}</span>
      </div>
    `
      )
      .join("");

    $("#palette-container").html(paletteHtml);
    // Render SVG icons in palette
    $("#palette-container [data-svg]").each(function () {
      const name = $(this).data("svg");
      const iconHtml = (typeof svg === "function" && svg(name)) || "";
      if (iconHtml) {
        $(this).html(iconHtml);
      }
    });
  },

  updateLayerTree() {
    if (!Doc.current) {
      return;
    }
    const treeHtml = _renderTreeNode(Doc.current, Canvas.selected);
    $("#layer-tree-container").html(treeHtml);
  },

  showProps(nodeId) {
    const $container = $("#prop-list-container");
    if (!$container.length) {
      return;
    }

    const node = Doc.findNode(nodeId);
    if (!node) {
      $container.html(`
        <div style="padding: 24px; text-align: center; color: var(--text-mute);">
          Select an element on the canvas to configure tokens and properties.
        </div>
      `);
      return;
    }

    const props = node.props || {};
    let html = `
      <div class="prop-group">
        <div class="prop-group-title">Element: <strong style="color:var(--c-blue)">${node.kind}</strong> <span style="font-size:10px; color:var(--fg-muted)">(${node.id})</span></div>
    `;

    // Text content prop (if text or button)
    if (node.kind === "text" || node.kind === "button") {
      html += `
        <div class="prop-row">
          <label class="prop-label">Content</label>
          <input type="text" class="prop-input" id="prop-text-val" value="${_escapeHtml(node.text || "")}">
        </div>
      `;
    }

    // Typography
    if (node.kind === "text" || node.kind === "button" || node.kind === "section") {
      html += `
        <div class="prop-row">
          <label class="prop-label">Font Size</label>
          <select class="prop-select" data-prop="size">
            <option value="">Default (md)</option>
            <option value="xs" ${props.size === "xs" ? "selected" : ""}>xs (11px)</option>
            <option value="sm" ${props.size === "sm" ? "selected" : ""}>sm (13px)</option>
            <option value="md" ${props.size === "md" ? "selected" : ""}>md (15px)</option>
            <option value="lg" ${props.size === "lg" ? "selected" : ""}>lg (22px)</option>
            <option value="xl" ${props.size === "xl" ? "selected" : ""}>xl (36px)</option>
            <option value="2xl" ${props.size === "2xl" ? "selected" : ""}>2xl (48px)</option>
          </select>
        </div>
        <div class="prop-row">
          <label class="prop-label">Weight</label>
          <select class="prop-select" data-prop="weight">
            <option value="">Default (normal)</option>
            <option value="normal" ${props.weight === "normal" ? "selected" : ""}>Normal (400)</option>
            <option value="medium" ${props.weight === "medium" ? "selected" : ""}>Medium (500)</option>
            <option value="semibold" ${props.weight === "semibold" ? "selected" : ""}>Semibold (600)</option>
            <option value="bold" ${props.weight === "bold" ? "selected" : ""}>Bold (700)</option>
            <option value="heavy" ${props.weight === "heavy" ? "selected" : ""}>Heavy (800)</option>
          </select>
        </div>
        <div class="prop-row">
          <label class="prop-label">Align</label>
          <select class="prop-select" data-prop="align">
            <option value="">Left</option>
            <option value="center" ${props.align === "center" ? "selected" : ""}>Center</option>
            <option value="right" ${props.align === "right" ? "selected" : ""}>Right</option>
            <option value="space-between" ${props.align === "space-between" ? "selected" : ""}>Space Between</option>
          </select>
        </div>
      `;
    }

    // Colors
    html += `
      <div class="prop-row">
        <label class="prop-label">Color</label>
        <select class="prop-select" data-prop="color">
          <option value="">Default</option>
          <option value="primary" ${props.color === "primary" ? "selected" : ""}>Primary Blue</option>
          <option value="secondary" ${props.color === "secondary" ? "selected" : ""}>Secondary Slate</option>
          <option value="muted" ${props.color === "muted" ? "selected" : ""}>Muted Grey</option>
          <option value="accent" ${props.color === "accent" ? "selected" : ""}>Royal Purple</option>
          <option value="danger" ${props.color === "danger" ? "selected" : ""}>Signal Red</option>
          <option value="inverse" ${props.color === "inverse" ? "selected" : ""}>White / Light</option>
        </select>
      </div>
    `;

    // Button Variant
    if (node.kind === "button") {
      html += `
        <div class="prop-row">
          <label class="prop-label">Variant</label>
          <select class="prop-select" data-prop="variant">
            <option value="primary" ${props.variant === "primary" ? "selected" : ""}>Primary (Blue)</option>
            <option value="secondary" ${props.variant === "secondary" ? "selected" : ""}>Secondary (Light)</option>
            <option value="accent" ${props.variant === "accent" ? "selected" : ""}>Accent (Purple)</option>
            <option value="danger" ${props.variant === "danger" ? "selected" : ""}>Danger (Red)</option>
            <option value="outline" ${props.variant === "outline" ? "selected" : ""}>Outline</option>
          </select>
        </div>
      `;
    }

    // Grid Columns
    if (node.kind === "grid") {
      html += `
        <div class="prop-row">
          <label class="prop-label">Columns</label>
          <select class="prop-select" data-prop="cols">
            <option value="1" ${Number(props.cols) === 1 ? "selected" : ""}>1 Column</option>
            <option value="2" ${Number(props.cols) === 2 ? "selected" : ""}>2 Columns</option>
            <option value="3" ${Number(props.cols) === 3 ? "selected" : ""}>3 Columns</option>
            <option value="4" ${Number(props.cols) === 4 ? "selected" : ""}>4 Columns</option>
          </select>
        </div>
      `;
    }

    // Layout & Spacing Tokens
    html += `
      <div class="prop-row">
        <label class="prop-label">Padding</label>
        <select class="prop-select" data-prop="pad">
          <option value="">Default</option>
          <option value="none" ${props.pad === "none" ? "selected" : ""}>None (0)</option>
          <option value="sm" ${props.pad === "sm" ? "selected" : ""}>Small (16px)</option>
          <option value="md" ${props.pad === "md" ? "selected" : ""}>Medium (24px)</option>
          <option value="lg" ${props.pad === "lg" ? "selected" : ""}>Large (48px)</option>
          <option value="xl" ${props.pad === "xl" ? "selected" : ""}>Extra Large (96px)</option>
        </select>
      </div>
      <div class="prop-row">
        <label class="prop-label">Gap</label>
        <select class="prop-select" data-prop="gap">
          <option value="">Default</option>
          <option value="none" ${props.gap === "none" ? "selected" : ""}>None (0)</option>
          <option value="sm" ${props.gap === "sm" ? "selected" : ""}>Small (8px)</option>
          <option value="md" ${props.gap === "md" ? "selected" : ""}>Medium (16px)</option>
          <option value="lg" ${props.gap === "lg" ? "selected" : ""}>Large (24px)</option>
          <option value="xl" ${props.gap === "xl" ? "selected" : ""}>Extra Large (48px)</option>
        </select>
      </div>
      <div class="prop-row">
        <label class="prop-label">Radius</label>
        <select class="prop-select" data-prop="radius">
          <option value="">Default</option>
          <option value="none" ${props.radius === "none" ? "selected" : ""}>None (0)</option>
          <option value="sm" ${props.radius === "sm" ? "selected" : ""}>Small (6px)</option>
          <option value="md" ${props.radius === "md" ? "selected" : ""}>Medium (10px)</option>
          <option value="lg" ${props.radius === "lg" ? "selected" : ""}>Large (16px)</option>
          <option value="full" ${props.radius === "full" ? "selected" : ""}>Pill / Full</option>
        </select>
      </div>
    `;

    // Image URL & Alt
    if (node.kind === "image") {
      html += `
        <div class="prop-row">
          <label class="prop-label">Image URL</label>
          <input type="text" class="prop-input" data-prop="src" value="${_escapeHtml(props.src || "")}" placeholder="https://...">
        </div>
        <div class="prop-row">
          <label class="prop-label">Alt Text</label>
          <input type="text" class="prop-input" data-prop="alt" value="${_escapeHtml(props.alt || "")}" placeholder="Description">
        </div>
      `;
    }

    // Direction
    if (node.kind === "section" || node.kind === "list") {
      html += `
        <div class="prop-row">
          <label class="prop-label">Direction</label>
          <select class="prop-select" data-prop="direction">
            <option value="">Column (Vertical)</option>
            <option value="row" ${props.direction === "row" ? "selected" : ""}>Row (Horizontal)</option>
          </select>
        </div>
      `;
    }

    html += `</div>`;

    // Node Operations
    if (node.id !== Doc.current.id) {
      html += `
        <div class="prop-group">
          <div class="prop-group-title">Actions</div>
          <div class="node-actions-bar">
            <button class="action-btn" id="btn-node-up" title="Move Up">↑ Up</button>
            <button class="action-btn" id="btn-node-down" title="Move Down">↓ Down</button>
            <button class="action-btn" id="btn-node-dup" title="Duplicate">⧉ Clone</button>
            <button class="action-btn danger" id="btn-node-del" title="Delete">✕ Remove</button>
          </div>
        </div>
      `;
    }

    $container.html(html);

    // Bind property changes
    $container.find("[data-prop]").on("change input", function () {
      const key = $(this).data("prop");
      const val = $(this).val();
      run("prop:set", nodeId, key, val);
    });

    $container.find("#prop-text-val").on("input", function () {
      const val = $(this).val();
      run("text:set", nodeId, val);
    });

    // Bind node actions
    $container.find("#btn-node-up").on("click", function () {
      run("block:move", nodeId, "up");
    });
    $container.find("#btn-node-down").on("click", function () {
      run("block:move", nodeId, "down");
    });
    $container.find("#btn-node-dup").on("click", function () {
      run("block:duplicate", nodeId);
    });
    $container.find("#btn-node-del").on("click", function () {
      Canvas.selected = null;
      run("block:remove", nodeId);
      Controls.showProps(null);
    });
  },

  bindEvents() {
    // Add block from palette (delegated)
    $(document).on("click", "#palette-container [data-add]", function () {
      if (!Doc.current) {
        App.toast("No document loaded", "error");
        return;
      }
      const kind = $(this).data("add");
      let parentId = Canvas.selected;
      if (!parentId) {
        parentId = Doc.current.id;
      } else {
        const selectedNode = Doc.findNode(parentId);
        if (
          selectedNode &&
          selectedNode.kind !== "section" &&
          selectedNode.kind !== "grid" &&
          selectedNode.kind !== "page"
        ) {
          const parent = Doc.findParent(parentId);
          parentId = parent ? parent.id : Doc.current.id;
        }
      }
      run("block:add", parentId, kind);
      App.toast("Added " + kind + " block", "success");
    });

    // Layer tree selection (delegated)
    $(document).on("click", "#layer-tree-container .tree-node", function (e) {
      e.stopPropagation();
      const id = $(this).data("id");
      Canvas.select(id);
    });
  },
};

function _renderTreeNode(node, selectedId, depth = 0) {
  if (!node) {
    return "";
  }
  const isSelected = node.id === selectedId;
  const padLeft = depth * 14 + 6;
  const label = node.text ? `"${node.text.slice(0, 16)}..."` : node.kind;

  let html = `
    <div class="tree-node ${isSelected ? "selected" : ""}" data-id="${node.id}" style="padding-left: ${padLeft}px">
      <div class="tree-node-title">
        <span>${_getIconForKind(node.kind)}</span>
        <span>${label}</span>
      </div>
      <span class="tree-node-kind">${node.kind}</span>
    </div>
  `;

  if (node.children && node.children.length) {
    html += node.children.map((c) => _renderTreeNode(c, selectedId, depth + 1)).join("");
  }

  return html;
}

function _getIconForKind(kind) {
  const map = {
    page: "templates",
    section: "section",
    text: "text",
    button: "button",
    image: "image",
    grid: "grid",
    list: "list",
    form: "form",
  };
  const iconName = map[kind] || "dot";
  if (typeof svg === "function") {
    const iconHtml = svg(iconName);
    return iconHtml ? `<span class="icon icon-sm" style="opacity:0.5">${iconHtml}</span>` : "•";
  }
  return "•";
}

function _escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
