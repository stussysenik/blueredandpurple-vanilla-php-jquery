/**
 * BlueWorldAndRed — Design OS
 * Diff Engine
 *
 * Compares two Doc IR snapshots (or two generated iterations) and
 * produces a structural diff the user can browse. Supports:
 *   - Doc IR vs Doc IR (structural diff of the node tree)
 *   - HTML vs HTML (text diff for generated output)
 *
 * The diff view renders side-by-side panels with highlighted changes.
 */
const Diff = {
  left: null,
  right: null,
  mode: "doc", // "doc" | "html"

  /**
   * Open the diff modal comparing two Doc IR objects.
   * @param {object} leftDoc - older version
   * @param {object} rightDoc - newer version
   * @param {string} leftLabel - label for left panel
   * @param {string} rightLabel - label for right panel
   */
  showDocDiff(leftDoc, rightDoc, leftLabel, rightLabel) {
    this.left = leftDoc;
    this.right = rightDoc;
    this.mode = "doc";
    leftLabel = leftLabel || "Previous";
    rightLabel = rightLabel || "Current";

    const diff = _structuralDiff(leftDoc, rightDoc);
    this._render(leftLabel, rightLabel, diff);
  },

  /**
   * Open the diff modal comparing two HTML strings (generated iterations).
   */
  showHtmlDiff(leftHtml, rightHtml, leftLabel, rightLabel) {
    this.left = leftHtml;
    this.right = rightHtml;
    this.mode = "html";
    leftLabel = leftLabel || "Iteration A";
    rightLabel = rightLabel || "Iteration B";

    const diff = _htmlDiff(leftHtml, rightHtml);
    this._render(leftLabel, rightLabel, diff);
  },

  /**
   * Compare current doc against a project snapshot.
   */
  showSnapshotDiff(project, snapshotIndex) {
    if (!project || !project.snapshots || !project.snapshots[snapshotIndex]) return;
    const snap = project.snapshots[snapshotIndex];
    if (typeof Doc !== "undefined" && Doc.current) {
      this.showDocDiff(snap.doc, Doc.current, snap.label, "Current canvas");
    }
  },

  // ── Render ──────────────────────────────────────────────────
  _render(leftLabel, rightLabel, diff) {
    const $overlay = $("#diff-overlay");
    if (!$overlay.length) {
      _createDiffModal();
      return this._render(leftLabel, rightLabel, diff);
    }

    // Summary stats
    const stats = diff.stats || { added: 0, removed: 0, changed: 0, unchanged: 0 };
    $("#diff-stats").html(`
      <span class="tag" style="background:var(--accent-faint);color:var(--accent);">+${stats.added} added</span>
      <span class="tag" style="background:rgba(220,38,38,0.1);color:#dc2626;">−${stats.removed} removed</span>
      <span class="tag" style="background:rgba(217,119,6,0.1);color:#d97706;">~${stats.changed} changed</span>
      <span class="tag">${stats.unchanged} unchanged</span>
    `);

    $("#diff-left-label").text(leftLabel);
    $("#diff-right-label").text(rightLabel);

    if (this.mode === "html") {
      $("#diff-left-body").html(diff.leftHtml);
      $("#diff-right-body").html(diff.rightHtml);
      $("#diff-left-body").removeClass("doc-diff").addClass("html-diff");
      $("#diff-right-body").removeClass("doc-diff").addClass("html-diff");
    } else {
      $("#diff-left-body").html(diff.leftHtml);
      $("#diff-right-body").html(diff.rightHtml);
      $("#diff-left-body").removeClass("html-diff").addClass("doc-diff");
      $("#diff-right-body").removeClass("html-diff").addClass("doc-diff");
    }

    $overlay.show();
  },

  hide() {
    $("#diff-overlay").hide();
  },
};

// ── Structural diff for Doc IR ─────────────────────────────────
function _structuralDiff(left, right) {
  const leftFlat = _flatten(left);
  const rightFlat = _flatten(right);
  const leftIds = Object.keys(leftFlat);
  const rightIds = Object.keys(rightFlat);

  let added = 0,
    removed = 0,
    changed = 0,
    unchanged = 0;

  // Build left panel HTML
  let leftHtml = "";
  for (const id of leftIds) {
    const leftNode = leftFlat[id];
    if (!rightFlat[id]) {
      removed++;
      leftHtml += _diffRow("removed", id, leftNode, null);
    } else {
      const rightNode = rightFlat[id];
      if (_nodeHash(leftNode) !== _nodeHash(rightNode)) {
        changed++;
        leftHtml += _diffRow("changed", id, leftNode, rightNode);
      } else {
        unchanged++;
        leftHtml += _diffRow("unchanged", id, leftNode, null);
      }
    }
  }

  // Build right panel HTML
  let rightHtml = "";
  for (const id of rightIds) {
    const rightNode = rightFlat[id];
    if (!leftFlat[id]) {
      added++;
      rightHtml += _diffRow("added", id, null, rightNode);
    } else {
      const leftNode = leftFlat[id];
      if (_nodeHash(leftNode) !== _nodeHash(rightNode)) {
        rightHtml += _diffRow("changed", id, leftNode, rightNode);
      } else {
        rightHtml += _diffRow("unchanged", id, rightNode, null);
      }
    }
  }

  return {
    leftHtml: leftHtml || '<div class="diff-empty">Empty document</div>',
    rightHtml: rightHtml || '<div class="diff-empty">Empty document</div>',
    stats: { added, removed, changed, unchanged },
  };
}

function _flatten(node, depth, result) {
  depth = depth || 0;
  result = result || {};
  if (!node) return result;
  result[node.id] = {
    id: node.id,
    kind: node.kind,
    text: node.text || "",
    props: node.props || {},
    depth: depth,
  };
  if (node.children) {
    for (const c of node.children) {
      _flatten(c, depth + 1, result);
    }
  }
  return result;
}

function _nodeHash(node) {
  return JSON.stringify({ kind: node.kind, text: node.text, props: node.props });
}

function _diffRow(status, id, leftNode, rightNode) {
  const node = leftNode || rightNode;
  const indent = (node.depth || 0) * 16;
  const label = node.text ? `"${node.text.slice(0, 30)}"` : node.kind;

  const statusClass = {
    added: "diff-added",
    removed: "diff-removed",
    changed: "diff-changed",
    unchanged: "diff-unchanged",
  }[status];

  const statusIcon = {
    added: "+",
    removed: "−",
    changed: "~",
    unchanged: " ",
  }[status];

  return `
    <div class="diff-row ${statusClass}" style="padding-left: ${indent + 8}px;">
      <span class="diff-icon">${statusIcon}</span>
      <span class="diff-kind">${node.kind}</span>
      <span class="diff-label">${label}</span>
    </div>
  `;
}

// ── HTML text diff ──────────────────────────────────────────────
function _htmlDiff(left, right) {
  const leftLines = (left || "").split("\n");
  const rightLines = (right || "").split("\n");

  // Simple LCS-based line diff
  const lcs = _lcsMatrix(leftLines, rightLines);
  const ops = _backtrace(lcs, leftLines, rightLines);

  let leftHtml = "",
    rightHtml = "";
  let added = 0,
    removed = 0,
    changed = 0,
    unchanged = 0;

  let leftLineNum = 1;
  let rightLineNum = 1;

  for (const op of ops) {
    if (op.type === "equal") {
      unchanged++;
      leftHtml += _htmlDiffRow("unchanged", leftLineNum, op.line);
      rightHtml += _htmlDiffRow("unchanged", rightLineNum, op.line);
      leftLineNum++;
      rightLineNum++;
    } else if (op.type === "delete") {
      removed++;
      leftHtml += _htmlDiffRow("removed", leftLineNum, op.line);
      leftLineNum++;
    } else if (op.type === "insert") {
      added++;
      rightHtml += _htmlDiffRow("added", rightLineNum, op.line);
      rightLineNum++;
    } else if (op.type === "replace") {
      changed++;
      leftHtml += _htmlDiffRow("removed", leftLineNum, op.oldLine);
      rightHtml += _htmlDiffRow("added", rightLineNum, op.newLine);
      leftLineNum++;
      rightLineNum++;
    }
  }

  return {
    leftHtml: leftHtml || '<div class="diff-empty">Empty</div>',
    rightHtml: rightHtml || '<div class="diff-empty">Empty</div>',
    stats: { added, removed, changed, unchanged },
  };
}

function _htmlDiffRow(status, lineNum, line) {
  const statusClass = {
    added: "diff-added",
    removed: "diff-removed",
    changed: "diff-changed",
    unchanged: "diff-unchanged",
  }[status];
  const escaped = line.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return `
    <div class="diff-html-row ${statusClass}">
      <span class="diff-linenum">${lineNum}</span>
      <span class="diff-code">${escaped || " "}</span>
    </div>
  `;
}

// ── LCS algorithm ───────────────────────────────────────────────
function _lcsMatrix(a, b) {
  const m = a.length,
    n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }
  return dp;
}

function _backtrace(dp, a, b) {
  const ops = [];
  let i = a.length,
    j = b.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
      ops.unshift({ type: "equal", line: a[i - 1] });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      ops.unshift({ type: "insert", line: b[j - 1] });
      j--;
    } else if (i > 0) {
      ops.unshift({ type: "delete", line: a[i - 1] });
      i--;
    }
  }
  return ops;
}

// ── Create diff modal DOM ──────────────────────────────────────
function _createDiffModal() {
  const modal = document.createElement("div");
  modal.id = "diff-overlay";
  modal.innerHTML = `
    <div class="diff-modal">
      <div class="diff-header">
        <h3 class="diff-title">Compare</h3>
        <div id="diff-stats" class="diff-stats"></div>
        <button class="btn btn-icon" onclick="Diff.hide()" aria-label="Close">
          <span data-svg="close"></span>
        </button>
      </div>
      <div class="diff-panels">
        <div class="diff-panel">
          <div class="diff-panel-header" id="diff-left-label">Previous</div>
          <div id="diff-left-body" class="diff-body doc-diff"></div>
        </div>
        <div class="diff-panel">
          <div class="diff-panel-header" id="diff-right-label">Current</div>
          <div id="diff-right-body" class="diff-body doc-diff"></div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  // Render icons
  modal.querySelectorAll("[data-svg]").forEach((el) => {
    const name = el.getAttribute("data-svg");
    if (typeof svg === "function" && svg(name)) {
      el.innerHTML = svg(name);
    }
  });

  // Close on backdrop click
  modal.addEventListener("click", (e) => {
    if (e.target === modal) Diff.hide();
  });

  // Close on Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.style.display !== "none") {
      Diff.hide();
    }
  });
}
