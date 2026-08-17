const Controls = {
  kinds: ["section", "text", "image", "button", "list", "grid"],

  init() {
    const html = "<h3>Blocks</h3><div class='palette'>" +
      Controls.kinds.map(k => "<button data-add='" + k + "'>" + k + "</button>").join("") +
      "</div><h3>Props</h3><div id='prop-list'></div><h3>History</h3><button id='btn-undo'>Undo</button> <button id='btn-redo'>Redo</button>";
    $("#controls").html(html);

    $("[data-add]").on("click", function () {
      const kind = $(this).data("add");
      const parent = Canvas.selected || Doc.current.id;
      run("block:add", parent, kind);
    });

    $("#btn-undo").on("click", function () { run("doc:undo"); });
    $("#btn-redo").on("click", function () { run("doc:redo"); });
  },

  showProps(nodeId) {
    const node = _findNode(Doc.current, nodeId);
    if (!node) return;
    const props = node.props || "";
    const html = Object.keys(props).map(k =>
      "<label>" + k + "<input data-prop='" + k + "' value='" + props[k] + "'></label>"
    ).join("") || "<em>No props</em>";
    $("#prop-list").html(html);

    $("#prop-list input").on("change", function () {
      const key = $(this).data("prop");
      const val = $(this).val();
      run("prop:set", nodeId, key, val);
    });
  }
};

function _findNode(node, id) {
  if (node.id === id) return node;
  if (node.children) {
    for (const c of node.children) {
      const found = _findNode(c, id);
      if (found) return found;
    }
  }
  return null;
}
