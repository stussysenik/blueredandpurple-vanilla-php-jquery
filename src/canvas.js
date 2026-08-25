/**
 * BlueWorldAndRed - Design OS
 * Canvas Engine & Visual Interactivity
 */
const Canvas = {
  selected: null,
  currentDevice: "desktop",
  zoomLevel: 1,

  render(doc, event) {
    if (!doc) {
      return;
    }
    const $canvas = $("#canvas");
    if (!$canvas.length) {
      return;
    }

    // Content-only changes (text / prop set): patch the affected node in
    // place. A full teardown would destroy a contenteditable mid-edit and
    // drop focus on every keystroke — so we avoid it for these.
    if (event && (event.type === "text" || event.type === "set") && event.id) {
      const $node = $canvas.find("[data-id='" + event.id + "']");
      if ($node.length) {
        const fresh = Doc.findNode(event.id);
        if (fresh) {
          if (event.type === "text") {
            $node.text(fresh.text || "");
          } else {
            // Re-apply token styles to the existing element.
            _applyTokens($node[0], fresh);
          }
        }
        return;
      }
      // Node not found in DOM (shouldn't happen) — fall through to rebuild.
    }

    const el = fold(doc);
    $canvas.empty().append(el);

    if (Canvas.selected) {
      const $selectedEl = $canvas.find("[data-id='" + Canvas.selected + "']");
      if ($selectedEl.length) {
        $selectedEl.addClass("selected");
      } else {
        Canvas.selected = null;
      }
    }
  },

  select(nodeId) {
    $("[data-kind]").removeClass("selected");
    const $el = $(`[data-id="${nodeId}"]`);
    if ($el.length) {
      $el.addClass("selected");
      Canvas.selected = nodeId;
      if (typeof Controls !== "undefined" && Controls.showProps) {
        Controls.showProps(nodeId);
      }
      if (typeof Controls !== "undefined" && Controls.updateLayerTree) {
        Controls.updateLayerTree();
      }
      Canvas.updateBreadcrumb(nodeId);
    }
  },

  updateBreadcrumb(nodeId) {
    const node = Doc.findNode(nodeId);
    if (!node) {
      $("#breadcrumb-trail").text("Document Root");
      return;
    }
    const path = [];
    let curr = node;
    while (curr) {
      path.unshift(`${curr.kind}#${curr.id.split("-")[0]}`);
      const parent = Doc.findParent(curr.id);
      curr = parent;
    }
    $("#breadcrumb-trail").text(path.join(" > "));
  },

  bind() {
    // Selection click
    $("#canvas").on("click", "[data-kind]", function (e) {
      e.stopPropagation();
      const id = $(this).data("id");
      Canvas.select(id);
    });

    // Double click to edit text inline
    $("#canvas").on("dblclick", '[data-kind="text"], [data-kind="button"]', function (e) {
      e.stopPropagation();
      const $this = $(this);
      $this.attr("contenteditable", "true").focus();

      // Select all text inside
      const range = document.createRange();
      range.selectNodeContents(this);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    });

    // Save text edit on blur or Enter (for single-line elements)
    $("#canvas").on("blur", "[contenteditable]", function () {
      const $this = $(this);
      const id = $this.data("id");
      const text = $this.text();
      $this.removeAttr("contenteditable");
      run("text:set", id, text);
    });

    // Keyboard shortcuts in contenteditable
    $("#canvas").on("keydown", "[contenteditable]", function (e) {
      if (e.key === "Enter" && !e.shiftKey && $(this).data("kind") === "button") {
        e.preventDefault();
        $(this).blur();
      }
    });

    // Re-render on Doc change
    Doc.onChange(function (doc) {
      Canvas.render(doc);
      if (typeof App !== "undefined" && App.updateStats) {
        App.updateStats();
      }
    });

    // Device switcher bindings
    $(".device-btn").on("click", function () {
      const device = $(this).data("device");
      Canvas.setDevice(device);
    });
  },

  setDevice(device) {
    Canvas.currentDevice = device;
    $(".device-btn").removeClass("active");
    $(`.device-btn[data-device="${device}"]`).addClass("active");

    const $frame = $("#canvas-frame");
    $frame.removeClass("device-desktop device-laptop device-tablet device-mobile");
    $frame.addClass(`device-${device}`);

    const dimensionMap = {
      desktop: "1200px (Desktop)",
      laptop: "1024px (Laptop)",
      tablet: "768px (Tablet)",
      mobile: "375px (Mobile)",
    };
    $("#status-viewport").text(dimensionMap[device] || "1200px");
  },
};
